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
    const { url, user_id } = await req.json();
    if (!url) throw new Error("URL is required");
    if (!user_id) throw new Error("user_id is required");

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
            .slice(0, 4000);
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

    // Ask AI to detect category, generate chat steps, AND extract business knowledge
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
            content: `You are a business category classifier, chat flow generator, AND business knowledge extractor for Israeli businesses.
Given a website URL and its content, you must:
1. Determine the business category
2. Generate a complete Hebrew chat flow (שלבי שיחה) tailored for that business type
3. Extract all useful business knowledge from the website for the AI chatbot

Here are the EXISTING categories in the system:
${categoriesList || "No categories exist yet."}

Rules for category:
1. If the business fits an existing category, return that category's "value" field
2. If NO existing category fits, create a new one
3. The value must be in english kebab-case

Rules for chat_steps:
1. Generate 5-8 steps in Hebrew including a "start" step and a final "summary" step
2. Each step has: id (string), messages (array of strings), options (array of {label, value?, nextStepId}), optional collectField (MUST be a simple string like "name" or "interest", NOT an object)
3. The flow should guide the visitor toward contacting via WhatsApp
4. Use relevant emojis in messages and option labels
5. CRITICAL: The chat steps MUST be specific to the DETECTED category and the actual services/products found on the website. Do NOT use generic hotel/vacation steps for non-hotel businesses. Match the flow to what the business actually does.
6. The final step should have isFinal: true and include a WhatsApp option with nextStepId: "whatsapp"
7. Include a "human" step for talking to a representative
8. IMPORTANT: collectField must be a simple string (e.g. "service_type"), NEVER an object
9. Double-check: if the business is NOT a hotel/vacation rental, do NOT include room booking, dates, or guest count steps

Rules for ai_context (business knowledge):
Extract ALL useful information from the website in Hebrew, organized with headers:
- שירותים / מוצרים (with prices if available)
- שעות פעילות
- כתובת ומיקום
- מספרי טלפון ליצירת קשר
- אודות העסק
- שאלות נפוצות
- מבצעים / הטבות
- יתרונות ייחודיים
If info is not found on the site, skip that section.

Also generate:
- welcome_message: A greeting in Hebrew with emoji, mentioning the business name from the website
- exit_intent_message: A persuasive Hebrew message to prevent leaving
- idle_reminder_message: A friendly Hebrew reminder

Return ONLY a JSON object, no markdown fences:
{
  "matched_existing": true/false,
  "value": "category-value",
  "label": "תווית בעברית",
  "emoji": "🏪",
  "group_name": "שם קבוצה בעברית",
  "description": "תיאור קצר בעברית",
  "business_name": "שם העסק שזוהה מהאתר",
  "welcome_message": "הודעת פתיחה",
  "exit_intent_message": "הודעת נטישה",
  "idle_reminder_message": "הודעת תזכורת",
  "ai_context": "מאגר הידע המלא בעברית עם כותרות וסעיפים",
  "chat_steps": [...]
}`
          },
          {
            role: "user",
            content: `Website URL: ${url}
Title: ${siteTitle}
Description: ${siteDescription}
Content excerpt: ${bodyText.slice(0, 3000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 5000,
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

    // Find the business owned by this user
    const { data: businesses } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", user_id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (businesses && businesses.length > 0) {
      const businessId = businesses[0].id;

      const updateData: Record<string, any> = {
        business_type: result.value,
      };

      if (result.chat_steps && Array.isArray(result.chat_steps) && result.chat_steps.length > 0) {
        updateData.chat_steps = result.chat_steps.map((step: any) => {
          if (step.collectField && typeof step.collectField !== "string") {
            step.collectField = step.collectField.name || undefined;
          }
          return step;
        });
      }
      if (result.welcome_message) updateData.welcome_message = result.welcome_message;
      if (result.exit_intent_message) updateData.exit_intent_message = result.exit_intent_message;
      if (result.idle_reminder_message) updateData.idle_reminder_message = result.idle_reminder_message;
      if (result.ai_context) updateData.ai_context = result.ai_context;
      if (result.business_name) updateData.name = result.business_name;

      await supabase
        .from("businesses")
        .update(updateData)
        .eq("id", businessId);

      await supabase
        .from("subscriptions")
        .update({ detected_category: result.value, business_id: businessId })
        .eq("user_id", user_id);
    }

    return new Response(JSON.stringify({
      category: result.value,
      label: result.label,
      is_new: !result.matched_existing,
      chat_steps_generated: !!(result.chat_steps?.length),
      ai_context_generated: !!result.ai_context,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("detect-business-category error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
