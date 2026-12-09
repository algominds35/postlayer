import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getStripe } from "@/lib/stripe/client";
import { appBaseUrl, getStripeEnv } from "@/lib/stripe/env";

export async function POST() {
  const stripeEnv = getStripeEnv();
  if (!stripeEnv.isConfigured) {
    return NextResponse.json(
      {
        error: "stripe_not_configured",
        message:
          "Stripe keys are not set. Configure STRIPE_SECRET_KEY before opening the Customer Portal.",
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
        message: "Only workspace owners can manage billing.",
      },
      { status: 403 },
    );
  }

  if (!getSupabaseEnv().hasServiceRole) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const admin = createAdminClient();
  const { data: customer } = await admin
    .from("stripe_customers")
    .select("stripe_customer_id")
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  if (!customer?.stripe_customer_id) {
    return NextResponse.json(
      {
        error: "no_stripe_customer",
        message:
          "No Stripe customer for this workspace yet. Start a paid plan checkout first.",
      },
      { status: 404 },
    );
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: customer.stripe_customer_id,
    return_url: `${appBaseUrl()}/dashboard/billing`,
  });

  return NextResponse.json({ url: session.url });
}
