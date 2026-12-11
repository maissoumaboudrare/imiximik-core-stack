import { sql } from "drizzle-orm";
import { query } from "@/lib/db";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await query(sql`select public.session_actor(null) as value`);
    return new Response("ok", { headers });
  } catch {
    return new Response("unavailable", { status: 503, headers });
  }
}
