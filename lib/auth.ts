import "server-only";
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "drizzle-orm";
import nodemailer from "nodemailer";
import { z } from "zod";
import { query } from "./db";
import { RequestError } from "./http";

const cookieName = "imiximik_session";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const emailAddress = z.string().trim().toLowerCase().pipe(z.email().max(254));

export function authConfigured() {
  return Boolean(process.env.APP_ORIGIN && (process.env.DATABASE_URL || process.env.PGPASSWORD) &&
    process.env.OTP_SECRET && process.env.SMTP_URL && process.env.SMTP_FROM);
}

function digest(email: string, token: string) {
  const key = process.env.OTP_SECRET;
  if (!key || key.length < 32) throw new RequestError(503);
  return createHmac("sha256", key).update(email + "\0" + token).digest("hex");
}

export async function sendCode(email: string) {
  const { SMTP_URL, SMTP_FROM } = process.env;
  if (!SMTP_URL || !SMTP_FROM) throw new RequestError(503);
  const token = randomInt(1_000_000).toString().padStart(6, "0");
  if (!(await query<boolean>(sql`select public.request_code(${email}, ${digest(email, token)}) as value`))) return;
  const smtp = new URL(SMTP_URL);
  const isLoopback = ["localhost", "127.0.0.1", "::1"].includes(smtp.hostname);
  const transport = nodemailer.createTransport({
    host: smtp.hostname, port: Number(smtp.port || (smtp.protocol === "smtps:" ? 465 : 587)),
    secure: smtp.protocol === "smtps:", requireTLS: !isLoopback,
    auth: smtp.username ? { user: decodeURIComponent(smtp.username), pass: decodeURIComponent(smtp.password) } : undefined,
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 10000,
  });
  await transport.sendMail({
    from: SMTP_FROM, to: email, subject: "Your sign-in code",
    text: `Your IMIXIMIK sign-in code is ${token}. It expires in 10 minutes.`,
  });
}

export async function confirmCode(email: string, token: string) {
  const value = randomBytes(32).toString("base64url");
  if (!(await query<boolean>(sql`select public.confirm_code(${email}, ${digest(email, token)}, ${hash(value)}) as value`))) {
    throw new RequestError(400);
  }
  (await cookies()).set(cookieName, value, {
    path: "/", httpOnly: true, sameSite: "lax", maxAge: 604800,
    secure: new URL(process.env.APP_ORIGIN!).protocol === "https:",
  });
}

export async function identity() {
  if (!authConfigured()) throw new RequestError(503);
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) throw new RequestError(401);
  const session = hash(token);
  const id = await query<string | null>(sql`select public.session_actor(${session}) as value`);
  if (!id) throw new RequestError(401);
  return { user: { id }, session };
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await query(sql`select public.close_session(${hash(token)})`);
  jar.delete(cookieName);
}
