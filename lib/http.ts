export class RequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request rejected (${status})`);
    this.status = status;
  }
}

export function requireOrigin(request: Request, origin: string | undefined) {
  if (!origin || request.headers.get("origin") !== new URL(origin).origin) {
    throw new RequestError(403);
  }
}

export async function boundedText(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400);
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => undefined);
        throw new RequestError(413);
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400);
  } finally {
    reader.releaseLock();
  }
}

export async function promptFrom(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    throw new RequestError(415);
  }
  const text = await boundedText(request, 10_000);
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    throw new RequestError(400);
  }
  if (!input || typeof input !== "object" || !("prompt" in input) ||
      typeof input.prompt !== "string" || !input.prompt.trim() || input.prompt.length > 2000) {
    throw new RequestError(400);
  }
  return input.prompt.trim();
}

export function api(action: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      return await action(request);
    } catch (error) {
      const status = error instanceof RequestError ? error.status : 500;
      if (status === 500) console.error("API action failed");
      return Response.json({ error: status }, {
        status, headers: { "Cache-Control": "no-store" },
      });
    }
  };
}
