import type { PlanId } from "@/config/pricing";

const PAID_PLANS = ["developer", "growth", "business", "scale"] as const;
export type PaidPlanId = (typeof PAID_PLANS)[number];

export function getStripeEnv() {
  const secretKey = process.env.STRIPE_SECRET_KEY ?? "";
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

  return {
    secretKey,
    webhookSecret,
    publishableKey,
    isConfigured: Boolean(secretKey),
    hasWebhookSecret: Boolean(webhookSecret),
    hasPublishableKey: Boolean(publishableKey),
  };
}

export function isPaidCheckoutPlan(planId: string): planId is PaidPlanId {
  return (PAID_PLANS as readonly string[]).includes(planId);
}

/** Map PostLayer plan → Stripe Price ID env var (names only in .env.example). */
export function getStripePriceIdForPlan(planId: PaidPlanId): string | null {
  const map: Record<PaidPlanId, string | undefined> = {
    developer: process.env.STRIPE_PRICE_DEVELOPER,
    growth: process.env.STRIPE_PRICE_GROWTH,
    business: process.env.STRIPE_PRICE_BUSINESS,
    scale: process.env.STRIPE_PRICE_SCALE,
  };
  const value = map[planId]?.trim();
  return value || null;
}

export function planIdFromStripePriceId(priceId: string | null | undefined): PlanId | null {
  if (!priceId) return null;
  const entries: Array<[PaidPlanId, string | undefined]> = [
    ["developer", process.env.STRIPE_PRICE_DEVELOPER],
    ["growth", process.env.STRIPE_PRICE_GROWTH],
    ["business", process.env.STRIPE_PRICE_BUSINESS],
    ["scale", process.env.STRIPE_PRICE_SCALE],
  ];
  for (const [planId, envPrice] of entries) {
    if (envPrice && envPrice === priceId) return planId;
  }
  return null;
}

export function appBaseUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}
