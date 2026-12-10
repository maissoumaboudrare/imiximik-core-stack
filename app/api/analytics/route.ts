import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { identity } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const { db } = await identity();
  const action = new URLSearchParams(await boundedText(request, 256)).get("action");
  if (action !== "enable" && action !== "disable" && action !== "record") throw new RequestError(400);
  const { error } = action === "record"
    ? await db.rpc("record_visit")
    : await db.rpc("set_analytics", { enabled: action === "enable" });
  if (error) throw error;
  return new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
});
