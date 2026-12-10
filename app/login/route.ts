import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { sessionDb } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const form = await boundedText(request, 2048);
  const email = new URLSearchParams(form).get("email")?.trim();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new RequestError(400);
  }
  const db = await sessionDb();
  const { error } = await db.auth.signInWithOtp({ email });
  if (error && error.status !== 429 && (error.status ?? 500) >= 500) throw error;
  return new Response("If eligible, you will receive a sign-in email.", {
    status: 202, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
});
