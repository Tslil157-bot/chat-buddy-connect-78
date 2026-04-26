import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const planLabels: Record<string, string> = {
  basic: "בסיסי",
  pro: "מתקדם",
  premium: "פרימיום",
};

const planPrices: Record<string, string> = {
  basic: "500",
  pro: "700",
  premium: "1,000",
};

const planLimits: Record<string, number> = {
  basic: 50,
  pro: 200,
  premium: -1,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const now = new Date();
    const results = { reminders_7: 0, reminders_3: 0, reminders_1: 0, expired: 0, deactivated: 0, reactivated: 0 };

    // Send reminders at 7, 3, and 1 days before trial end
    for (const daysLeft of [7, 3, 1]) {
      const targetDate = new Date(now);
      targetDate.setDate(targetDate.getDate() + daysLeft);
      const dateStr = targetDate.toISOString().split("T")[0];

      const { data: reminderSubs } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("status", "trial")
        .gte("trial_end_date", `${dateStr}T00:00:00`)
        .lt("trial_end_date", `${dateStr}T23:59:59`);

      for (const sub of reminderSubs || []) {
        try {
          // Fetch monthly lead count for this business
          let leadsUsed = 0;
          if (sub.business_id) {
            const monthStart = new Date();
            monthStart.setDate(1);
            monthStart.setHours(0, 0, 0, 0);
            const { count } = await supabase
              .from("leads")
              .select("id", { count: "exact", head: true })
              .eq("business_id", sub.business_id)
              .gte("created_at", monthStart.toISOString());
            leadsUsed = count || 0;
          }

          const leadsLimit = planLimits[sub.plan] ?? 50;

          await supabase.functions.invoke("send-transactional-email", {
            body: {
              templateName: "trial-reminder",
              recipientEmail: sub.customer_email,
              idempotencyKey: `trial-reminder-${sub.id}-${daysLeft}d`,
              templateData: {
                customerName: sub.customer_name,
                daysLeft,
                planName: planLabels[sub.plan] || sub.plan,
                planPrice: planPrices[sub.plan] || "500",
                upgradeUrl: "https://chat-buddy-connect-78.lovable.app/upgrade",
                leadsUsed,
                leadsLimit,
              },
            },
          });
          console.log(`Sent ${daysLeft}-day reminder to ${sub.customer_email} (leads: ${leadsUsed}/${leadsLimit})`);
        } catch (e) {
          console.error(`Failed to send reminder to ${sub.customer_email}:`, e);
        }
      }

      if (daysLeft === 7) results.reminders_7 = reminderSubs?.length || 0;
      if (daysLeft === 3) results.reminders_3 = reminderSubs?.length || 0;
      if (daysLeft === 1) results.reminders_1 = reminderSubs?.length || 0;
    }

    // Find expired trials (past trial_end_date)
    const { data: expiredSubs } = await supabase
      .from("subscriptions")
      .select("*, business_id")
      .eq("status", "trial")
      .lt("trial_end_date", now.toISOString());

    for (const sub of expiredSubs || []) {
      await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("id", sub.id);

      if (sub.business_id) {
        await supabase
          .from("businesses")
          .update({ is_active: false })
          .eq("id", sub.business_id);
        results.deactivated++;
      }

      // Send trial-expired email with plans
      try {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "trial-expired",
            recipientEmail: sub.customer_email,
            idempotencyKey: `trial-expired-${sub.id}`,
            templateData: {
              customerName: sub.customer_name,
            },
          },
        });
        console.log(`Sent trial-expired email to ${sub.customer_email}`);
      } catch (e) {
        console.error(`Failed to send trial-expired email to ${sub.customer_email}:`, e);
      }

      console.log(`Trial expired & business deactivated for: ${sub.customer_email}`);
    }
    results.expired = expiredSubs?.length || 0;

    // Reactivate businesses whose subscription became 'active' (paid)
    const { data: activeSubs } = await supabase
      .from("subscriptions")
      .select("*, business_id")
      .eq("status", "active")
      .not("business_id", "is", null);

    for (const sub of activeSubs || []) {
      const { data: biz } = await supabase
        .from("businesses")
        .select("is_active")
        .eq("id", sub.business_id)
        .single();

      if (biz && !biz.is_active) {
        await supabase
          .from("businesses")
          .update({ is_active: true })
          .eq("id", sub.business_id);
        results.reactivated++;
        console.log(`Business reactivated for paid subscription: ${sub.customer_email}`);
      }
    }

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
