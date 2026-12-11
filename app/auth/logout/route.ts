import { api, requireOrigin } from "@/lib/http";
import { signOut } from "@/lib/auth";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  await signOut();
  return new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
});
