import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const email = "integration-fixture@example.com";
const base = "http://127.0.0.1:3000";
const origin = "http://localhost:3000";
const form = (path, fields, cookies = "") => fetch(base + path, {
  method: "POST", redirect: "manual", headers: { origin, cookie: cookies },
  body: new URLSearchParams(fields),
});

assert.equal((await form("/login", { email })).status, 202, "OTP request");
let token;
for (let retry = 0; retry < 20 && !token; retry++) {
  await setTimeout(500);
  const inbox = await fetch("http://127.0.0.1:54324/api/v1/messages");
  assert.equal(inbox.status, 200, "Mailpit inbox");
  const { messages } = await inbox.json();
  const newest = messages?.find(({ To }) => To?.some(({ Address }) => Address === email));
  if (newest) {
    const response = await fetch("http://127.0.0.1:54324/api/v1/message/" + newest.ID);
    const message = await response.json();
    token = message.HTML?.match(/<strong>([0-9]{6})<\/strong>/)?.[1];
  }
}
assert.ok(token, "six-digit OTP received via local SMTP");
const confirmed = await form("/auth/confirm", { email, token });
assert.equal(confirmed.status, 303, "OTP confirmation");
const cookie = confirmed.headers.getSetCookie().map((entry) => entry.split(";")[0]).join("; ");
assert.ok(cookie, "session cookie issued");
const account = async () => {
  const response = await fetch(base + "/account", { headers: { cookie } });
  assert.equal(response.status, 200, "authenticated account");
  return response.json();
};
assert.equal((await account()).paid, false);
console.log("PASS email: OTP sent into Mailpit, confirmed, authenticated account reached");

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});
const { data, error } = await db.auth.admin.listUsers();
assert.equal(Boolean(error), false, "local Auth admin lookup status " + (error?.status ?? "none"));
const actor = data.users.find((user) => user.email === email)?.id;
assert.ok(actor);
const payload = JSON.stringify({
  id: "evt_integration_fixture", type: "checkout.session.completed", livemode: false,
  data: { object: {
    id: "cs_test_integration_fixture", mode: "payment", payment_status: "paid",
    client_reference_id: actor, metadata: { application: "imiximik-core-stack" },
  } },
});
for (const attempt of [1, 2]) {
  const response = await fetch(base + "/api/stripe", {
    method: "POST", body: payload, headers: {
      "stripe-signature": Stripe.webhooks.generateTestHeaderString({
        payload, secret: process.env.STRIPE_WEBHOOK_SECRET,
      }),
    },
  });
  assert.equal(response.status, 204, `signed event attempt ${attempt}`);
}
assert.equal((await account()).paid, true);
console.log("PASS billing: synthetic Stripe webhook verified, replay accepted, entitlement active");

for (let attempt = 1; attempt <= 11; attempt++) {
  const response = await fetch(base + "/api/ai", {
    method: "POST", headers: { origin, cookie, "content-type": "application/json" },
    body: JSON.stringify({ prompt: "Return a fixture." }),
  });
  assert.equal(response.status, attempt <= 10 ? 200 : 429, `AI attempt ${attempt}`);
  if (attempt <= 10) assert.deepEqual(await response.json(), { text: "Local model fixture" });
}
console.log("PASS AI: simulated provider response delivered; eleventh request blocked by quota");
