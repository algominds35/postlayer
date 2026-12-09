import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import type { PlanId } from "@/config/pricing";
import { planIdFromStripePriceId } from "./env";

function subscriptionPriceId(sub: Stripe.Subscription): string | null {
  const item = sub.items?.data?.[0];
  const price = item?.price;
  if (!price) return null;
  return typeof price === "string" ? price : price.id;
}

function toIso(seconds: number | null | undefined) {
  if (!seconds) return null;
  return new Date(seconds * 1000).toISOString();
}

export async function upsertStripeCustomer(
  admin: SupabaseClient,
  workspaceId: string,
  stripeCustomerId: string,
  billingEmail?: string | null,
) {
  const now = new Date().toISOString();
  const { error } = await admin.from("stripe_customers").upsert(
    {
      workspace_id: workspaceId,
      stripe_customer_id: stripeCustomerId,
      billing_email: billingEmail ?? null,
      updated_at: now,
    },
    { onConflict: "workspace_id" },
  );
  if (error) throw error;
}

export async function syncSubscriptionFromStripe(
  admin: SupabaseClient,
  sub: Stripe.Subscription,
  workspaceIdHint?: string | null,
) {
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const priceId = subscriptionPriceId(sub);
  const mappedPlan = planIdFromStripePriceId(priceId);
  const metadataPlan = (sub.metadata?.plan_id as PlanId | undefined) ?? null;

  let workspaceId = workspaceIdHint ?? sub.metadata?.workspace_id ?? null;

  if (!workspaceId) {
    const { data: customer } = await admin
      .from("stripe_customers")
      .select("workspace_id")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();
    workspaceId = customer?.workspace_id ?? null;
  }

  if (!workspaceId) {
    throw new Error(
      `Cannot sync subscription ${sub.id}: workspace_id not found`,
    );
  }

  const activeStatuses = new Set(["active", "trialing", "past_due"]);
  const paidPlan = mappedPlan ?? metadataPlan;
  const effectivePlan: PlanId =
    activeStatuses.has(sub.status) && paidPlan ? paidPlan : "free";
  const recordedPlan: PlanId = paidPlan ?? "free";

  const now = new Date().toISOString();
  const { error: subError } = await admin.from("stripe_subscriptions").upsert(
    {
      workspace_id: workspaceId,
      stripe_subscription_id: sub.id,
      stripe_customer_id: customerId,
      stripe_price_id: priceId,
      status: sub.status,
      plan_id: recordedPlan,
      current_period_start: toIso(sub.current_period_start),
      current_period_end: toIso(sub.current_period_end),
      cancel_at_period_end: Boolean(sub.cancel_at_period_end),
      canceled_at: toIso(sub.canceled_at),
      raw: sub as unknown as Record<string, unknown>,
      updated_at: now,
    },
    { onConflict: "stripe_subscription_id" },
  );
  if (subError) throw subError;

  const { error: wsError } = await admin
    .from("workspaces")
    .update({
      plan_id: effectivePlan,
      updated_at: now,
    })
    .eq("id", workspaceId);
  if (wsError) throw wsError;

  await upsertStripeCustomer(admin, workspaceId, customerId);

  return { workspaceId, planId: effectivePlan, status: sub.status };
}

export async function handleCheckoutSessionCompleted(
  admin: SupabaseClient,
  session: Stripe.Checkout.Session,
) {
  const workspaceId = session.metadata?.workspace_id;
  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : session.customer?.id;

  if (!workspaceId || !customerId) {
    throw new Error("checkout.session.completed missing workspace or customer");
  }

  await upsertStripeCustomer(
    admin,
    workspaceId,
    customerId,
    session.customer_details?.email ?? session.customer_email,
  );

  if (session.mode === "subscription" && session.subscription) {
    // Full sync happens on customer.subscription.* events; seed plan from metadata.
    const planId = (session.metadata?.plan_id as PlanId | undefined) ?? "free";
    if (planId !== "free") {
      await admin
        .from("workspaces")
        .update({ plan_id: planId, updated_at: new Date().toISOString() })
        .eq("id", workspaceId);
    }
  }
}
