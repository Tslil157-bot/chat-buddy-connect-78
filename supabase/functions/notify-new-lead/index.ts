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
    const { business_id, collected_data, trigger_type, source_url } = await req.json();

    if (!business_id) {
      return new Response(JSON.stringify({ error: "business_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Look up business name, owner, and CRM settings
    const { data: business, error: bizErr } = await supabase
      .from("businesses")
      .select("name, owner_id, crm_webhook_url, crm_google_sheets_url")
      .eq("id", business_id)
      .single();

    if (bizErr || !business) {
      console.error("Business not found:", bizErr);
      return new Response(JSON.stringify({ error: "Business not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract known fields from collected_data
    const data = collected_data || {};
    const leadName = data["שם"] || data["name"] || data["customer_name"] || data["שם מלא"] || "";
    const leadPhone = data["טלפון"] || data["phone"] || data["customer_phone"] || data["מספר טלפון"] || data["נייד"] || "";
    const leadEmail = data["אימייל"] || data["email"] || data["customer_email"] || data["מייל"] || "";

    // Build summary of all collected data
    const collectedSummary = Object.entries(data)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    // CRM payload for webhook/sheets
    const crmPayload = {
      business_name: business.name,
      business_id,
      lead_name: leadName,
      lead_phone: leadPhone,
      lead_email: leadEmail,
      trigger_type: trigger_type || "chat",
      source_url: source_url || "",
      collected_data: data,
      created_at: new Date().toISOString(),
    };

    // Fire webhook, sheets, and email in parallel
    const tasks: Promise<void>[] = [];

    // 1. CRM Webhook
    if (business.crm_webhook_url) {
      tasks.push(
        fetch(business.crm_webhook_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(crmPayload),
        })
          .then((r) => {
            console.log(`Webhook response: ${r.status}`);
          })
          .catch((e) => {
            console.error("Webhook error:", e.message);
          })
      );
    }

    // 2. Google Sheets Webhook
    if (business.crm_google_sheets_url) {
      tasks.push(
        fetch(business.crm_google_sheets_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(crmPayload),
        })
          .then((r) => {
            console.log(`Google Sheets response: ${r.status}`);
          })
          .catch((e) => {
            console.error("Google Sheets error:", e.message);
          })
      );
    }

    // 3. Email notification
    const { data: profile } = await supabase
      .from("profiles")
      .select("email")
      .eq("user_id", business.owner_id)
      .single();

    if (profile?.email) {
      const idempotencyKey = `new-lead-${business_id}-${Date.now()}`;
      tasks.push(
        supabase.functions
          .invoke("send-transactional-email", {
            body: {
              templateName: "new-lead-notification",
              recipientEmail: profile.email,
              idempotencyKey,
              templateData: {
                businessName: business.name,
                leadName,
                leadPhone,
                leadEmail,
                triggerType: trigger_type || "chat",
                sourceUrl: source_url || "",
                collectedSummary,
              },
            },
          })
          .then(() => {
            console.log(`Email sent to ${profile.email}`);
          })
          .catch((e) => {
            console.error("Email error:", e.message);
          })
      );
    }

    await Promise.allSettled(tasks);

    console.log(`Lead notification processed for business ${business.name}`);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in notify-new-lead:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
