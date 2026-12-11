import { sql } from "drizzle-orm";
import { userQuery } from "@/lib/db";
import { identity } from "@/lib/auth";
import { api } from "@/lib/http";

export const GET = api(async () => {
  const { session } = await identity();
  const data = await userQuery(session, sql`select public.account_status() as value`);
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
});
