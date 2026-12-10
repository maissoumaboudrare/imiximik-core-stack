import { identity } from "@/lib/supabase";
import { api } from "@/lib/http";

export const GET = api(async () => {
  const { db } = await identity();
  const { data, error } = await db.rpc("account_status");
  if (error) throw error;
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
});
