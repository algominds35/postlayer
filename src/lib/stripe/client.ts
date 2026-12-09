import Stripe from "stripe";
import { getStripeEnv } from "./env";

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  const { secretKey, isConfigured } = getStripeEnv();
  if (!isConfigured) {
    throw new Error(
      "Stripe is not configured. Set STRIPE_SECRET_KEY (and related env vars).",
    );
  }
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(secretKey, {
      apiVersion: "2025-02-24.acacia",
      typescript: true,
    });
  }
  return stripeSingleton;
}

export function resetStripeClientForTests() {
  stripeSingleton = null;
}
