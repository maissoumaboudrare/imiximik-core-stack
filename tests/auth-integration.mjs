import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";

let message = "";
const smtp = createServer((socket) => {
  socket.setEncoding("utf8");
  socket.write("220 local mail fixture\r\n");
  let buffer = "";
  let body = null;
  socket.on("data", (chunk) => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf("\r\n")) !== -1) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (body !== null) {
        if (line === ".") {
          message = body;
          body = null;
          socket.write("250 accepted\r\n");
        } else {
          body += line + "\n";
        }
      } else if (line.startsWith("EHLO")) {
        socket.write("250 localhost\r\n");
      } else if (line === "DATA") {
        body = "";
        socket.write("354 send message\r\n");
      } else if (line === "QUIT") {
        socket.end("221 bye\r\n");
      } else {
        socket.write("250 ok\r\n");
      }
    }
  });
});
await new Promise((resolve) => smtp.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:55320";
const child = spawn(process.execPath, ["scripts/start.mjs"], {
  stdio: "inherit",
  env: {
    ...process.env, HOSTNAME: "127.0.0.1", PORT: "55320", APP_ORIGIN: origin,
    OTP_SECRET: "integration_fixture_only_not_a_credential",
    SMTP_URL: `smtp://127.0.0.1:${smtp.address().port}`, SMTP_FROM: "fixture@example.test",
  },
});

function post(path, fields, cookie = "") {
  return fetch(origin + path, { method: "POST", redirect: "manual",
    headers: { origin, cookie }, body: new URLSearchParams(fields) });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 30 && !ready; attempt++) {
    await delay(250);
    ready = await fetch(origin + "/api/health").then((response) => response.ok).catch(() => false);
  }
  assert.ok(ready, "app reaches PostgreSQL with the runtime role");
  for (const route of ["/account", "/admin"]) {
    const anonymous = await fetch(origin + route);
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.headers.get("x-robots-tag"), "noindex, nofollow");
  }
  const email = "integration@example.test";
  assert.equal((await post("/login", { email })).status, 202);
  const token = message.match(/sign-in code is (\d{6})/)?.[1];
  assert.ok(token, "six-digit code arrives via SMTP");
  const confirmation = await post("/auth/confirm", { email, token });
  assert.equal(confirmation.status, 303);
  const cookie = confirmation.headers.get("set-cookie").split(";")[0];
  const options = { headers: { cookie } };
  assert.equal((await post("/auth/confirm", { email, token })).status, 400, "OTP is single-use");
  const account = await fetch(origin + "/account", options);
  assert.equal(account.status, 200);
  assert.deepEqual(await account.json(), { analytics: false, paid: false });
  assert.equal((await fetch(origin + "/admin", options)).status, 403);
  assert.equal((await post("/auth/logout", {}, cookie)).status, 303);
  assert.equal((await fetch(origin + "/account", options)).status, 401);
  console.log("PASS PostgreSQL + SMTP sign-in, OTP replay rejection, role and logout");
} finally {
  child.kill();
  smtp.close();
}
