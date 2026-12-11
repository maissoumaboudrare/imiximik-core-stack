import { sql } from "drizzle-orm";
import { query } from "@/lib/db";
import { configuredGenerator } from "@/lib/ai";
import { api, promptFrom, RequestError, requireOrigin } from "@/lib/http";
import { identity } from "@/lib/auth";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const { user } = await identity();
  const prompt = await promptFrom(request);
  const generator = configuredGenerator();
  const data = await query<boolean>(sql`select public.reserve_ai(${user.id}::uuid) as value`);
  if (!data) throw new RequestError(429);
  return Response.json({ text: await generator.generate(prompt) }, {
    headers: { "Cache-Control": "no-store" },
  });
});
