import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { emailAddress, sendCode } from "@/lib/auth";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const form = await boundedText(request, 2048);
  const email = emailAddress.safeParse(new URLSearchParams(form).get("email"));
  if (!email.success) throw new RequestError(400);
  await sendCode(email.data);
  return new Response("If eligible, you will receive a sign-in email.", {
    status: 202, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
});
