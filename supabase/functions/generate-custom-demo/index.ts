import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { businessName } = await req.json();
    if (!businessName || typeof businessName !== "string") {
      return new Response(JSON.stringify({ error: "businessName is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `אתה מומחה ביצירת תכני דמו לעסקים ישראליים. אתה יוצר תוכן בעברית בלבד.
המשתמש ייתן לך שם/תיאור של תחום עסקי, ואתה צריך להחזיר JSON מדויק בפורמט הבא.

חשוב מאוד:
- כל הטקסט בעברית
- אימוג׳י מתאימים
- 4 מוצרים/שירותים רלוונטיים עם מחירים ריאליים ב-₪
- 5 שלבי צ׳אט עם אפשרויות בחירה (ללא הקלדה)
- השלב האחרון חייב להיות isFinal: true עם collectField: "summary"
- צבעים בפורמט HSL (רק המספרים, לדוגמה: "262 83% 58%")`;

    const userPrompt = `צור דמו עבור העסק: "${businessName}"

החזר JSON בדיוק בפורמט הזה:
{
  "chatFlow": {
    "businessName": "שם העסק",
    "businessEmoji": "🏪",
    "greeting": "הודעת פתיחה",
    "exitIntentMessage": "הודעת נטישה",
    "idleReminderMessage": "הודעת תזכורת",
    "whatsappNumber": "972501234567",
    "steps": [
      {
        "id": "step1",
        "messages": ["הודעה ראשונה"],
        "options": [
          { "label": "אפשרות 1", "emoji": "👍", "nextStepId": "step2", "value": "option1" },
          { "label": "אפשרות 2", "emoji": "👎", "nextStepId": "step2", "value": "option2" }
        ],
        "collectField": "interest"
      },
      {
        "id": "step2",
        "messages": ["הודעה שנייה"],
        "options": [
          { "label": "אפשרות", "emoji": "✅", "nextStepId": "step3", "value": "val" }
        ],
        "collectField": "details"
      },
      {
        "id": "step3",
        "messages": ["הודעה שלישית"],
        "options": [
          { "label": "אפשרות", "emoji": "📱", "nextStepId": "step4", "value": "val" }
        ],
        "collectField": "contact"
      },
      {
        "id": "step4",
        "messages": ["הודעה רביעית"],
        "options": [
          { "label": "אפשרות", "emoji": "💬", "nextStepId": "final", "value": "val" }
        ],
        "collectField": "timing"
      },
      {
        "id": "final",
        "messages": ["תודה! הנה סיכום הפרטים שלך:"],
        "options": [
          { "label": "שלח ב-WhatsApp", "emoji": "💬", "nextStepId": "done", "value": "whatsapp" }
        ],
        "isFinal": true,
        "collectField": "summary"
      }
    ]
  },
  "siteContent": {
    "heroTitle": "כותרת ראשית",
    "heroSub": "תת כותרת",
    "products": [
      { "name": "מוצר 1", "price": "₪100", "badge": "חדש", "img": "🎁" },
      { "name": "מוצר 2", "price": "₪200", "img": "📦" },
      { "name": "מוצר 3", "price": "₪150", "badge": "פופולרי", "img": "⭐" },
      { "name": "מוצר 4", "price": "₪300", "img": "🏆" }
    ],
    "bannerText": "🎉 טקסט באנר",
    "accent": "262 83% 58%",
    "accentGlow": "262 83% 70%"
  }
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const parsed = JSON.parse(jsonStr);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-custom-demo error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
