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

    // Send day 25 reminder emails
    for (const sub of reminderSubs || []) {
      console.log(`Day 25 reminder for: ${sub.customer_email}`);
      // TODO: Send actual email when email infra is ready
      // await supabase.functions.invoke("send-transactional-email", {
      //   body: {
      //     templateName: "trial-reminder",
      //     recipientEmail: sub.customer_email,
      //     idempotencyKey: `trial-reminder-${sub.id}`,
      //     templateData: { name: sub.customer_name },
      //   },
      // });
    }

    // Find expired trials (past trial_end_date)
    const { data: expiredSubs } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("status", "trial")
      .lt("trial_end_date", now.toISOString());

    // Mark as expired and send expiry email
    for (const sub of expiredSubs || []) {
      await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("id", sub.id);

      console.log(`Trial expired for: ${sub.customer_email}`);
      // TODO: Send actual email when email infra is ready
      // await supabase.functions.invoke("send-transactional-email", {
      //   body: {
      //     templateName: "trial-expired",
      //     recipientEmail: sub.customer_email,
      //     idempotencyKey: `trial-expired-${sub.id}`,
      //     templateData: { name: sub.customer_name },
      //   },
      // });
    }

    return new Response(
      JSON.stringify({
        reminders_sent: reminderSubs?.length || 0,
        expired: expiredSubs?.length || 0,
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
