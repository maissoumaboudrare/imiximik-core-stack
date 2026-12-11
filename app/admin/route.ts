import { sql } from "drizzle-orm";
import { userQuery } from "@/lib/db";
import { identity } from "@/lib/auth";
import { api, RequestError } from "@/lib/http";

export const GET = api(async () => {
  const { session } = await identity();
  try {
    const data = await userQuery(session, sql`select public.admin_summary() as value`);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause && typeof cause === "object" && "code" in cause && cause.code === "42501") {
      throw new RequestError(403);
    }
    throw error;
  }
});
