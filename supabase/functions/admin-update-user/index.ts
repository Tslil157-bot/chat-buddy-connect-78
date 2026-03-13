import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization header");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify caller is admin
    const callerClient = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) throw new Error("Not authenticated");

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: caller.id, _role: "admin" });
    if (!isAdmin) throw new Error("Not authorized - admin only");

    const { user_id, display_name, email, business_id } = await req.json();
    if (!user_id) throw new Error("user_id is required");

    // Update profile
    if (display_name !== undefined) {
      const { error: profileError } = await adminClient
        .from("profiles")
        .update({ display_name })
        .eq("user_id", user_id);
      if (profileError) throw profileError;
    }

    // Update email via admin API if changed
    if (email) {
      const { error: authError } = await adminClient.auth.admin.updateUserById(user_id, { email });
      if (authError) throw authError;
      // Also update in profiles
      await adminClient.from("profiles").update({ email }).eq("user_id", user_id);
    }

    // Update business assignment
    if (business_id !== undefined) {
      // Remove old ownership
      await adminClient.from("businesses").update({ owner_id: caller.id }).eq("owner_id", user_id);
      // Assign new business if provided
      if (business_id) {
        const { error: bizError } = await adminClient
          .from("businesses")
          .update({ owner_id: user_id })
          .eq("id", business_id);
        if (bizError) throw bizError;
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
