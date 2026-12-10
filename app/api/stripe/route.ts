import Stripe from "stripe";
import { api, boundedText, RequestError } from "@/lib/http";
import { serviceDb } from "@/lib/supabase";

export const POST = api(async (request) => {
  const signature = request.headers.get("stripe-signature");
  if (!signature) throw new RequestError(400);
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new RequestError(503);
  const body = await boundedText(request, 128_000);
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    throw new RequestError(400);
  }
  if (event.livemode && process.env.ENABLE_LIVE_STRIPE !== "true") throw new RequestError(400);
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    if (session.metadata?.application === "imiximik-core-stack" && session.mode === "payment" && session.payment_status === "paid" && session.client_reference_id) {
      const { error } = await serviceDb().rpc("record_payment", {
        event_id: event.id, session_id: session.id, actor: session.client_reference_id,
      });
      if (error) throw error;
    }
  }
  return new Response(null, { status: 204 });
});
