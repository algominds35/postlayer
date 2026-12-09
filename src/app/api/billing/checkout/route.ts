import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getStripe } from "@/lib/stripe/client";
import {
  appBaseUrl,
  getStripeEnv,
  getStripePriceIdForPlan,
  isPaidCheckoutPlan,
} from "@/lib/stripe/env";
import { upsertStripeCustomer } from "@/lib/stripe/sync";

const bodySchema = z.object({
  planId: z.enum(["developer", "growth", "business", "scale"]),
});

export async function POST(request: Request) {
  const stripeEnv = getStripeEnv();
  if (!stripeEnv.isConfigured) {
    return NextResponse.json(
      {
        error: "stripe_not_configured",
        message:
          "Stripe keys are not set. Configure STRIPE_SECRET_KEY and price IDs before checkout.",
      },
      { status: 503 },
    );
  }

  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      {
        error:
          ctx.reason === "not_configured"
            ? "supabase_not_configured"
            : "unauthenticated",
      },
      { status: 401 },
    );
  }

  if (ctx.membership.role !== "owner") {
    return NextResponse.json(
      {
        error: "owner_required",
        message: "Only workspace owners can start checkout.",
      },
      { status: 403 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isPaidCheckoutPlan(parsed.data.planId)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }

  const priceId = getStripePriceIdForPlan(parsed.data.planId);
  if (!priceId) {
    return NextResponse.json(
      {
        error: "price_not_configured",
        message: `Set STRIPE_PRICE_${parsed.data.planId.toUpperCase()} to a Stripe Price ID.`,
      },
      { status: 503 },
    );
  }

  if (!getSupabaseEnv().hasServiceRole) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const admin = createAdminClient();
  const stripe = getStripe();

  const { data: existing } = await admin
    .from("stripe_customers")
    .select("stripe_customer_id")
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  let customerId = existing?.stripe_customer_id as string | undefined;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: ctx.user.email ?? undefined,
      name: ctx.workspace.name,
      metadata: {
        workspace_id: ctx.workspace.id,
        workspace_slug: ctx.workspace.slug,
      },
    });
    customerId = customer.id;
    await upsertStripeCustomer(
      admin,
      ctx.workspace.id,
      customerId,
      ctx.user.email,
    );
  }

  const base = appBaseUrl();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/dashboard/billing?checkout=success`,
    cancel_url: `${base}/dashboard/billing?checkout=canceled`,
    client_reference_id: ctx.workspace.id,
    metadata: {
      workspace_id: ctx.workspace.id,
      plan_id: parsed.data.planId,
    },
    subscription_data: {
      metadata: {
        workspace_id: ctx.workspace.id,
        plan_id: parsed.data.planId,
      },
    },
    allow_promotion_codes: true,
  });

  if (!session.url) {
    return NextResponse.json(
      { error: "checkout_session_failed" },
      { status: 500 },
    );
  }

  return NextResponse.json({ url: session.url, sessionId: session.id });
}
