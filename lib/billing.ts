import "server-only";
import Stripe from "stripe";
import { RequestError } from "./http";

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  const testKey = /^(sk|rk|rkcs)_test_/.test(key ?? "");
  const liveKey = /^(sk|rk)_live_/.test(key ?? "");
  if (!key || (!testKey && !(liveKey && process.env.ENABLE_LIVE_STRIPE === "true"))) {
    throw new RequestError(503);
  }
  return new Stripe(key, { timeout: 10_000, maxNetworkRetries: 1 });
}
