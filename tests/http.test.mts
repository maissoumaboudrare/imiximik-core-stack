import test from "node:test";
import assert from "node:assert/strict";
import { boundedText, promptFrom, requireOrigin } from "../lib/http.ts";

test("only the configured origin is accepted", () => {
  const request = new Request("https://local.example", { headers: { origin: "https://local.example" } });
  assert.doesNotThrow(() => requireOrigin(request, "https://local.example"));
  assert.throws(() => requireOrigin(request, "https://other.example"), { status: 403 });
  assert.throws(() => requireOrigin(new Request("https://local.example"), "https://local.example"), { status: 403 });
});

test("body limit counts bytes and rejects invalid UTF-8", async () => {
  await assert.rejects(boundedText(new Request("http://localhost", { method: "POST", body: "éé" }), 3), { status: 413 });
  await assert.rejects(boundedText(new Request("http://localhost", { method: "POST", body: Uint8Array.of(255) }), 3), { status: 400 });
});

test("AI accepts only a bounded text prompt in JSON", async () => {
  const payload = (body: string, type = "application/json") =>
    new Request("http://localhost", { method: "POST", body, headers: { "content-type": type } });
  assert.equal(await promptFrom(payload('{"prompt":" hello "}')), "hello");
  await assert.rejects(promptFrom(payload('{"prompt":123}')), { status: 400 });
  await assert.rejects(promptFrom(payload("{")), { status: 400 });
  await assert.rejects(promptFrom(payload("{}", "text/plain")), { status: 415 });
});
