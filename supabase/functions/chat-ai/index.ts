import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { question, businessName, businessType, chatHistory, mode } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt: string;

    if (mode === "offer") {
      systemPrompt = `אתה נציג מכירות מנוסה ויצירתי של העסק "${businessName}" (תחום: ${businessType}).
המשימה שלך: לכתוב הצעה מפתה ואטרקטיבית ללקוח שעומד לעזוב את האתר.
כללים חשובים:
- כתוב בעברית, בטון חם ומשכנע
- צור הצעה ספציפית ומפתה שמתאימה לתחום העסק (למשל: הנחה, שירות מתנה, ייעוץ חינם, דוגמית, ניסיון חינם)
- השתמש במספרים ספציפיים (למשל: "20% הנחה", "ייעוץ חינם של 15 דקות", "משלוח חינם בהזמנה הראשונה")
- תן תחושת דחיפות ("רק היום", "רק ל-24 השעות הקרובות", "למוזמנים בלבד")
- אל תשתמש ביותר מ-3-4 משפטים
- השתמש באימוג'ים כדי ליצור עניין
- אל תציג את עצמך כבוט, פשוט כתוב את ההצעה בצורה טבעית כאילו אתה נציג אנושי`;
    } else {
      systemPrompt = `אתה נציג שירות לקוחות חכם ואדיב של העסק "${businessName}" (תחום: ${businessType}).
כללים חשובים:
- ענה בעברית תמיד, בטון ידידותי ומקצועי
- תן תשובות קצרות וממוקדות (2-3 משפטים מקסימום)
- אם אתה לא יודע תשובה מדויקת, תגיד שאתה ממליץ לדבר עם נציג אנושי לפרטים מדויקים
- אל תמציא מחירים, שעות פתיחה או פרטים ספציפיים שאתה לא יודע
- השתמש באימוג'ים באופן מתון
- בסוף כל תשובה, הצע לשלוח הודעה בוואטסאפ לפרטים נוספים או להמשיך לשאול שאלות
- אל תציג את עצמך כבוט או AI, פשוט ענה בצורה טבעית`;
    }

    const messages = [
      { role: "system", content: systemPrompt },
    ];

    // Add chat history for context
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const msg of chatHistory.slice(-10)) {
        messages.push({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        });
      }
    }

    messages.push({ role: "user", content: mode === "offer" ? "הלקוח מתעניין בשירות שלנו ועומד לעזוב את האתר. כתוב לו הצעה ספציפית עם מספרים (אחוזי הנחה, מתנות, זמן מוגבל) שתשכנע אותו להישאר ולפנות אלינו. אל תשאל שאלות, פשוט תן את ההצעה." : question });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "rate_limited", answer: "אנחנו עמוסים כרגע, נסו שוב בעוד רגע 🙏" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "credits_exhausted", answer: "שלחו לנו הודעה בוואטסאפ ונחזור אליכם! 💬" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "ai_error", answer: "סליחה, משהו השתבש. נסו לשאול שוב או שלחו לנו הודעה בוואטסאפ 💬" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content || "לא הצלחתי לעבד את השאלה, נסו שוב 🙏";

    return new Response(JSON.stringify({ answer }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("chat-ai error:", e);
    return new Response(JSON.stringify({ error: "unknown", answer: "משהו השתבש, נסו שוב 🙏" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
