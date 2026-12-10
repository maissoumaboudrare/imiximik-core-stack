import { identity } from "@/lib/supabase";
import { api, RequestError } from "@/lib/http";

export const GET = api(async () => {
  const { db } = await identity();
  const { data, error } = await db.rpc("admin_summary");
  if (error?.code === "42501") throw new RequestError(403);
  if (error) throw error;
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
});
