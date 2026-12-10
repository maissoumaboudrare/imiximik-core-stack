import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { RequestError } from "./http";

export function authConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

export async function sessionDb() {
  if (!authConfigured()) throw new RequestError(503);
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        for (const { name, value, options } of entries) {
          jar.set(name, value, { ...options, httpOnly: true, sameSite: "lax",
            secure: new URL(process.env.APP_ORIGIN!).protocol === "https:" });
        }
      },
    },
  });
}

export async function identity() {
  const db = await sessionDb();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) throw new RequestError(401);
  return { db, user };
}

export function serviceDb() {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new RequestError(503);
  return createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
