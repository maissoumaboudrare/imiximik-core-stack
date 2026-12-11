import { api, boundedText, RequestError, requireOrigin } from "@/lib/http";
import { emailAddress, confirmCode } from "@/lib/auth";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const form = new URLSearchParams(await boundedText(request, 2048));
  const email = emailAddress.safeParse(form.get("email"));
  const token = form.get("token")?.trim();
  if (!email.success || !token || !/^\d{6}$/.test(token)) throw new RequestError(400);
  await confirmCode(email.data, token);
  return new Response(null, {
    status: 303, headers: { Location: "/", "Cache-Control": "no-store" },
  });
});
