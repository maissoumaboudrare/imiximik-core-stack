import { sql } from "drizzle-orm";
import { userQuery } from "@/lib/db";
import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { identity } from "@/lib/auth";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const { session } = await identity();
  const action = new URLSearchParams(await boundedText(request, 256)).get("action");
  if (action !== "enable" && action !== "disable" && action !== "record") throw new RequestError(400);
  await userQuery(session, action === "record"
    ? sql`select public.record_visit()`
    : sql`select public.set_analytics(${action === "enable"})`);
  return new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
});
