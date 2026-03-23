import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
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

    // Find trials expiring in 5 days (day 25 reminder)
    const reminderDate = new Date(now);
    reminderDate.setDate(reminderDate.getDate() + 5);
    const reminderDateStr = reminderDate.toISOString().split("T")[0];

    const { data: reminderSubs } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("status", "trial")
      .gte("trial_end_date", `${reminderDateStr}T00:00:00`)
      .lt("trial_end_date", `${reminderDateStr}T23:59:59`);

    for (const sub of reminderSubs || []) {
      console.log(`Day 25 reminder for: ${sub.customer_email}`);
    }

    // Find expired trials (past trial_end_date)
    const { data: expiredSubs } = await supabase
      .from("subscriptions")
      .select("*, business_id")
      .eq("status", "trial")
      .lt("trial_end_date", now.toISOString());

    let deactivatedCount = 0;

    for (const sub of expiredSubs || []) {
      // Mark subscription as expired
      await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("id", sub.id);

      // Deactivate the associated business so the chat widget stops working
      if (sub.business_id) {
        await supabase
          .from("businesses")
          .update({ is_active: false })
          .eq("id", sub.business_id);
        deactivatedCount++;
      }

      console.log(`Trial expired & business deactivated for: ${sub.customer_email}`);
    }

    // Reactivate businesses whose subscription became 'active' (paid)
    const { data: activeSubs } = await supabase
      .from("subscriptions")
      .select("*, business_id")
      .eq("status", "active")
      .not("business_id", "is", null);

    let reactivatedCount = 0;

    for (const sub of activeSubs || []) {
      // Check if the business is currently inactive — reactivate it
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
        reactivatedCount++;
        console.log(`Business reactivated for paid subscription: ${sub.customer_email}`);
      }
    }

    return new Response(
      JSON.stringify({
        reminders_sent: reminderSubs?.length || 0,
        expired: expiredSubs?.length || 0,
        deactivated: deactivatedCount,
        reactivated: reactivatedCount,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
