import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import { RequestError } from "./http";

function database() {
  const { DATABASE_URL, PGHOST, PGDATABASE, PGPASSWORD } = process.env;
  if (!DATABASE_URL && !(PGHOST && PGDATABASE && PGPASSWORD)) throw new RequestError(503);
  return drizzle(new Pool({ connectionString: DATABASE_URL, max: 8,
    connectionTimeoutMillis: 5000, statement_timeout: 5000 }));
}

let instance: ReturnType<typeof database> | undefined;
export const db = () => instance ??= database();

export async function query<T>(statement: ReturnType<typeof sql>) {
  const result = await db().execute<{ value: T }>(statement);
  return result.rows[0]?.value;
}

export async function userQuery<T>(hash: string, statement: ReturnType<typeof sql>) {
  return db().transaction(async (tx) => {
    await tx.execute(sql`select set_config('imiximik.session', ${hash}, true)`);
    const result = await tx.execute<{ value: T }>(statement);
    return result.rows[0]?.value;
  });
}
