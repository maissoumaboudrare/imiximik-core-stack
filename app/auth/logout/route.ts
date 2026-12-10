import { api, requireOrigin } from "@/lib/http";
import { sessionDb } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const db = await sessionDb();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw error;
  return new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
});
