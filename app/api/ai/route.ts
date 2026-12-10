import { configuredGenerator } from "@/lib/ai";
import { api, promptFrom, RequestError, requireOrigin } from "@/lib/http";
import { identity, serviceDb } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const { user } = await identity();
  const prompt = await promptFrom(request);
  const generator = configuredGenerator();
  const { data, error } = await serviceDb().rpc("reserve_ai", { actor: user.id });
  if (error) throw error;
  if (!data) throw new RequestError(429);
  return Response.json({ text: await generator.generate(prompt) }, {
    headers: { "Cache-Control": "no-store" },
  });
});
