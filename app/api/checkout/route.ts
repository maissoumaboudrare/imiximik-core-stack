import { stripe } from "@/lib/billing";
import { api, RequestError, requireOrigin } from "@/lib/http";
import { identity } from "@/lib/supabase";

export const POST = api(async (request) => {
  requireOrigin(request, process.env.APP_ORIGIN);
  const { user } = await identity();
  const price = process.env.STRIPE_PRICE_ID;
  if (!price) throw new RequestError(503);
  const origin = new URL(process.env.APP_ORIGIN!).origin;
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ price, quantity: 1 }],
    client_reference_id: user.id,
    metadata: { application: "imiximik-core-stack" },
    success_url: `${origin}/`,
    cancel_url: `${origin}/`,
  });
  if (!session.url) throw new Error("Checkout URL missing");
  return new Response(null, { status: 303, headers: { Location: session.url, "Cache-Control": "no-store" } });
});
