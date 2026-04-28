import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Map Stripe product IDs to internal plan names (more robust than price IDs)
const PRODUCT_TO_PLAN: Record<string, string> = {
  // Basic
  "prod_UL1Rk8P5lHSnch": "basic",  // בסיסי - חודשי מוזל
  "prod_UKfainsnYA0Wje": "basic",  // בסיסי - שנתי
  "prod_UDkRiQIF7jkLox": "basic",  // בסיסי - Basic
  // Pro
  "prod_UL1Ts6JlQGhcob": "pro",    // מתקדם - חודשי מוזל
  "prod_UKfaJZ3Lu2G3A6": "pro",    // מתקדם - שנתי
  "prod_UDkRYKc5egAIwL": "pro",    // מתקדם - Pro
  // Premium
  "prod_ULDg7JsB1Gn7vQ": "premium", // פרימיום - חודשי מוזל
  "prod_UKfd9y2V3aZ4zf": "premium", // פרימיום - שנתי
  "prod_UDkSs9SHCpVohA": "premium", // פרימיום - Premium
};

function planFromPrice(price: Stripe.Price | undefined): string | null {
  if (!price) return null;
  const productId = typeof price.product === "string" ? price.product : price.product?.id;
  if (productId && PRODUCT_TO_PLAN[productId]) return PRODUCT_TO_PLAN[productId];
  // Fallback by amount (ILS minor units)
  const amt = price.unit_amount || 0;
  if (amt >= 90000) return "premium"; // ≥900 ILS
  if (amt >= 30000) return "pro";     // ≥300 ILS
  if (amt > 0) return "basic";
  return null;
}

const log = (s: string, d?: unknown) => console.log(`[stripe-webhook] ${s}`, d ? JSON.stringify(d) : "");

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY")!;
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    const body = await req.text();
    let event: Stripe.Event;

    if (webhookSecret) {
      const sig = req.headers.get("stripe-signature");
      if (!sig) return new Response("Missing signature", { status: 400 });
      try {
        event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
      } catch (err) {
        log("Signature verification failed", { error: String(err) });
        return new Response(`Webhook Error: ${err}`, { status: 400 });
      }
    } else {
      log("WARNING: STRIPE_WEBHOOK_SECRET not set - skipping signature check");
      event = JSON.parse(body);
    }

    log("event", { type: event.type, id: event.id });

    // Helper: activate by customer email
    async function activateByEmail(email: string, plan: string | null) {
      const updates: Record<string, unknown> = {
        status: "active",
        activated_at: new Date().toISOString(),
      };
      if (plan) updates.plan = plan;

      const { data: subs, error } = await supabase
        .from("subscriptions")
        .update(updates)
        .eq("customer_email", email)
        .select("business_id");

      if (error) { log("update sub error", error); return; }
      log("subs activated", { count: subs?.length, email, plan });

      // Fallback: no subscription row matched -> try to find user and create/link one
      if (!subs || subs.length === 0) {
        log("no subscription matched email, attempting fallback create", { email });
        const { data: userList } = await supabase.auth.admin.listUsers();
        const user = userList?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
        if (!user) { log("no auth user found for email", { email }); return; }

        // Find their business
        const { data: biz } = await supabase
          .from("businesses").select("id").eq("owner_id", user.id).limit(1).maybeSingle();

        const insertRow: Record<string, unknown> = {
          user_id: user.id,
          customer_email: email,
          customer_name: user.user_metadata?.display_name || email.split("@")[0],
          plan: plan || "basic",
          status: "active",
          activated_at: new Date().toISOString(),
          business_id: biz?.id || null,
        };
        const { error: insErr } = await supabase.from("subscriptions").insert(insertRow);
        if (insErr) { log("insert sub error", insErr); return; }
        if (biz?.id) await supabase.from("businesses").update({ is_active: true }).eq("id", biz.id);
        log("subscription created via fallback", { email, plan });
        return;
      }

      // Reactivate businesses
      for (const s of subs || []) {
        if (s.business_id) {
          await supabase.from("businesses").update({ is_active: true }).eq("id", s.business_id);
        }
      }
    }

    async function deactivateByEmail(email: string) {
      const { data: subs } = await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("customer_email", email)
        .select("business_id");
      for (const s of subs || []) {
        if (s.business_id) {
          await supabase.from("businesses").update({ is_active: false }).eq("id", s.business_id);
        }
      }
      log("subs deactivated", { email });
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const email = session.customer_email || session.customer_details?.email;
        if (!email) { log("no email in session"); break; }

        let plan: string | null = null;
        if (session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription as string);
          const priceId = sub.items.data[0]?.price.id;
          plan = PRICE_TO_PLAN[priceId] || null;
        }
        await activateByEmail(email, plan);
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const sub = event.data.object as Stripe.Subscription;
        const customer = await stripe.customers.retrieve(sub.customer as string);
        const email = (customer as Stripe.Customer).email;
        if (!email) break;
        const priceId = sub.items.data[0]?.price.id;
        const plan = PRICE_TO_PLAN[priceId] || null;
        if (sub.status === "active" || sub.status === "trialing") {
          await activateByEmail(email, plan);
        } else if (["canceled", "unpaid", "past_due", "incomplete_expired"].includes(sub.status)) {
          await deactivateByEmail(email);
        }
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customer = await stripe.customers.retrieve(sub.customer as string);
        const email = (customer as Stripe.Customer).email;
        if (email) await deactivateByEmail(email);
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const email = invoice.customer_email;
        if (email) {
          log("payment failed", { email });
        }
        break;
      }
      default:
        log("unhandled event", event.type);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
