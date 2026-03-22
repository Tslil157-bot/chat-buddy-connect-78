import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, subscription_id } = await req.json();
    if (!url) throw new Error("URL is required");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("AI API key not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch website to get context
    let siteTitle = "";
    let siteDescription = "";
    let bodyText = "";
    try {
      const siteRes = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept": "text/html",
        },
      });
      if (siteRes.ok) {
        const html = await siteRes.text();
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        siteTitle = titleMatch ? titleMatch[1].trim() : "";
        const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        siteDescription = descMatch ? descMatch[1] : "";
        const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
        if (bodyMatch) {
          bodyText = bodyMatch[1]
            .replace(/<script[\s\S]*?<\/script>/gi, "")
            .replace(/<style[\s\S]*?<\/style>/gi, "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 2000);
        }
      }
    } catch {
      // If we can't fetch the site, we'll work with the URL alone
    }

    // Get existing categories
    const { data: existingCategories } = await supabase
      .from("business_categories")
      .select("value, label, emoji, group_name");

    const categoriesList = (existingCategories || [])
      .map((c: any) => `${c.emoji} ${c.value} (${c.label}) - group: ${c.group_name}`)
      .join("\n");

    // Ask AI to detect category
    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are a business category classifier. Given a website URL and its content, determine the business category.

Here are the EXISTING categories in the system:
${categoriesList || "No categories exist yet."}

Rules:
1. If the business fits an existing category, return that category's "value" field
2. If NO existing category fits, create a new one
3. Return ONLY a JSON object, no markdown

Response format:
{
  "matched_existing": true/false,
  "value": "category-value-in-english-kebab-case",
  "label": "תווית בעברית",
  "emoji": "🏪",
  "group_name": "שם קבוצה בעברית",
  "description": "תיאור קצר בעברית"
}`
          },
          {
            role: "user",
            content: `Website URL: ${url}
Title: ${siteTitle}
Description: ${siteDescription}
Content excerpt: ${bodyText.slice(0, 1000)}`
          }
        ],
        temperature: 0.2,
        max_tokens: 300,
      }),
    });

    if (!aiRes.ok) throw new Error("AI request failed");

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse category from AI");

    const result = JSON.parse(jsonMatch[0]);

    // If it's a new category, insert it
    if (!result.matched_existing) {
      const maxSort = existingCategories?.length
        ? Math.max(...existingCategories.map((_: any, i: number) => i)) + 1
        : 0;

      await supabase.from("business_categories").insert({
        value: result.value,
        label: result.label,
        emoji: result.emoji || "💼",
        group_name: result.group_name || "כללי",
        description: result.description || "",
        sort_order: maxSort + 1,
      });
    }

    // Update subscription with detected category
    if (subscription_id) {
      await supabase
        .from("subscriptions")
        .update({ detected_category: result.value })
        .eq("id", subscription_id);
    }

    return new Response(JSON.stringify({ category: result.value, label: result.label, is_new: !result.matched_existing }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
