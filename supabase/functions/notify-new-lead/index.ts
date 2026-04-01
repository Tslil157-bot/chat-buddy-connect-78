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

    // Look up business name and owner email
    const { data: business, error: bizErr } = await supabase
      .from("businesses")
      .select("name, owner_id")
      .eq("id", business_id)
      .single();

    if (bizErr || !business) {
      console.error("Business not found:", bizErr);
      return new Response(JSON.stringify({ error: "Business not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get owner email from profiles
    const { data: profile } = await supabase
      .from("profiles")
      .select("email")
      .eq("user_id", business.owner_id)
      .single();

    if (!profile?.email) {
      console.error("Owner email not found for business:", business_id);
      return new Response(JSON.stringify({ error: "Owner email not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract known fields from collected_data
    const data = collected_data || {};
    const leadName = data["שם"] || data["name"] || data["שם מלא"] || "";
    const leadPhone = data["טלפון"] || data["phone"] || data["מספר טלפון"] || "";
    const leadEmail = data["אימייל"] || data["email"] || data["מייל"] || "";

    // Build summary of all collected data
    const collectedSummary = Object.entries(data)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    const idempotencyKey = `new-lead-${business_id}-${Date.now()}`;

    await supabase.functions.invoke("send-transactional-email", {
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
    });

    console.log(`Lead notification sent to ${profile.email} for business ${business.name}`);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in notify-new-lead:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
