import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getStripeEnv } from "@/lib/stripe/env";
import { constructStripeEvent } from "@/lib/stripe/webhook";
import {
  handleCheckoutSessionCompleted,
  syncSubscriptionFromStripe,
} from "@/lib/stripe/sync";
import { getStripe } from "@/lib/stripe/client";

export async function POST(request: Request) {
  const stripeEnv = getStripeEnv();
  if (!stripeEnv.isConfigured || !stripeEnv.hasWebhookSecret) {
    return NextResponse.json(
      { error: "stripe_not_configured" },
      { status: 503 },
    );
  }

  if (!getSupabaseEnv().hasServiceRole) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = constructStripeEvent(payload, signature);
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(admin, session);
        if (
          session.mode === "subscription" &&
          typeof session.subscription === "string"
        ) {
          const sub = await getStripe().subscriptions.retrieve(
            session.subscription,
          );
          await syncSubscriptionFromStripe(
            admin,
            sub,
            session.metadata?.workspace_id,
          );
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscriptionFromStripe(admin, sub);
        break;
      }
      default:
        // Acknowledge unhandled event types without error.
        break;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "webhook_handler_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
