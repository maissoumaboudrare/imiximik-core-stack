import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { sessionDb } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const form = new URLSearchParams(await boundedText(request, 2048));
  const email = form.get("email")?.trim();
  const token = form.get("token")?.trim();
  if (!email || email.length > 254 || !token || !/^\d{6}$/.test(token)) throw new RequestError(400);
  const db = await sessionDb();
  const { error } = await db.auth.verifyOtp({ type: "email", email, token });
  if (error) throw new RequestError(error.status === 429 ? 429 : 400);
  return new Response(null, {
    status: 303, headers: { Location: "/", "Cache-Control": "no-store" },
  });
});
