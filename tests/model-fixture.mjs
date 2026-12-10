const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "api.openai.com") {
    const body = JSON.parse(init.body);
    if (url.pathname !== "/v1/responses" || init.method !== "POST" ||
        init.headers.Authorization !== "Bearer local_model_fixture" ||
        body.input !== "Return a fixture." || body.store !== false ||
        body.max_output_tokens !== 300 || body.tools !== undefined) {
      return new Response(null, { status: 422 });
    }
    return Response.json({ output: [{ type: "message", content: [
      { type: "output_text", text: "Local model fixture" },
    ] }] });
  }
  if (url.hostname === "api.stripe.com") throw new Error("External Stripe access is disabled");
  return original(input, init);
};
