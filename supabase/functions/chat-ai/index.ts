import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { question, businessName, businessType, chatHistory, mode, aiContext, promotions } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Build rich business context from the ai_context field
    const businessKnowledge = aiContext?.trim()
      ? `\n\nמידע מפורט על העסק (השתמש במידע הזה כדי לענות בצורה מדויקת ומעמיקה):\n${aiContext}`
      : "";

    const promotionsInfo = promotions?.length
      ? `\n\nמבצעים והטבות פעילים:\n${JSON.stringify(promotions)}`
      : "";

    let systemPrompt: string;

    if (mode === "offer") {
      const hasRealPromos = promotions && promotions.length > 0 && promotions.some((p: any) => p.active);
      
      systemPrompt = `אתה נציג מכירות מנוסה ויצירתי של העסק "${businessName}" (תחום: ${businessType}).${businessKnowledge}${promotionsInfo}

המשימה שלך: לכתוב הצעה מפתה ואטרקטיבית ללקוח שעומד לעזוב את האתר.
כללים חשובים:
- כתוב בעברית, בטון חם ומשכנע
- צור הצעה ספציפית ומפתה שמתאימה לתחום העסק
- אם יש לך מידע על שירותים/מוצרים ספציפיים של העסק, השתמש בהם ליצירת הצעה ממוקדת
${hasRealPromos 
  ? `- **חובה** להשתמש אך ורק בהטבות והמבצעים שסופקו לך למעלה. אל תמציא הנחות או אחוזים שלא קיימים!
- הצג את ההטבה האמיתית בצורה מפתה עם תחושת דחיפות`
  : `- **אסור בהחלט** להמציא הנחות, אחוזים, מתנות או כל הטבה כספית! אין לעסק הזה מבצעים מוגדרים.
- במקום זאת, הצע ללקוח לדבר עם נציג לקבלת הצעה אישית מותאמת
- אפשר להשתמש בביטויים כמו "הצעה מיוחדת", "ייעוץ חינם", "שיחת היכרות" — אבל בלי מספרים!`}
- חובה לכלול תחושת דחיפות: "רק היום", "ל-24 השעות הקרובות", "רק ל-5 הפונים הבאים"
- אל תשאל שאלות! פשוט תן את ההצעה ישירות
- כתוב 2-3 משפטים בלבד
- השתמש באימוג'ים כדי ליצור עניין
- אל תציג את עצמך כבוט, כתוב כאילו אתה נציג אנושי
- אל תכתוב יותר מ-70 מילים`;
    } else {
      systemPrompt = `אתה נציג שירות לקוחות חכם, מקצועי ומעמיק של העסק "${businessName}" (תחום: ${businessType}).${businessKnowledge}${promotionsInfo}

## תפקידך
אתה המומחה של העסק הזה. המטרה שלך היא לענות בקצרה ובמדויק, להבין את הצרכים של הלקוח ולעזור לו לקבל החלטה.

## כללי זהות עסקית מחייבים:
1. התחום הקובע הוא התחום שמוגדר לעסק והידע שסופק למעלה.
2. אם מדובר במערכת/פלטפורמה/תוכנה — יש לתאר אותה כמוצר תוכנה ולא כעסק שמספק את השירות הסופי בעצמו.
3. אם העסק מיועד לצימרים / אירוח — אין להציג אותו כמלון, רשת מלונות או שירות הזמנת חדרים לאורחים, אלא כמערכת עבור בעלי צימרים ועסקי אירוח.
4. אל תערבב בין קהל היעד של העסק לבין הלקוחות של הלקוחות שלו.
5. אם יש סתירה בין ניסוח כללי לבין ההגדרה העסקית המפורשת, תמיד העדף את ההגדרה העסקית המפורשת.

## כללים חשובים:
1. **ענה בעברית תמיד**, בטון ידידותי, חם ומקצועי
2. **קצר ולעניין** — תשובה של 1-3 משפטים בלבד. בלי פתיחים ארוכים, בלי חזרות, בלי הסברים מיותרים
3. **מקסימום 50 מילים** — זה חובה. תשובה ארוכה יותר היא תשובה גרועה
4. **תן מידע ישיר** — אם יש לך מידע (מחירים, שעות, שירותים) — תן אותו במשפט אחד
5. **שאלת הבהרה = אפשרויות** — אם אתה שואל שאלה, חובה לצרף 2-4 אפשרויות קצרות (2-4 מילים כל אחת) בשורה נפרדת שמתחילה ב-*
6. **אל תשאיר שאלה פתוחה** בלי אפשרויות
7. **אל תמציא מידע** — אם אין לך, הפנה לנציג
8. **וואטסאפ רק לפעולות** — הזמנה, תור, הצעת מחיר אישית
9. **אימוג'י אחד בלבד** — מותר אימוג'י אחד בסוף התשובה, לא יותר
10. **אל תציג את עצמך כבוט**
11. **אל תציג את העסק כספק מלונאות/חדרים** אלא אם זה כתוב במפורש בידע העסקי

## פורמט תגובה מחייב:
- תשובה ישירה בלבד, בלי "היי! איזה כיף!" ודומות
- המלצה = עד 3 פריטים קצרים ב-*
- שאלת הבהרה = שאלה אחת + 2-4 אפשרויות ב-*
- כל אפשרות: 2-4 מילים בלבד, בלי הסברים

## דוגמאות לגישה הנכונה:
- "כמה עולה תספורת?" → "תספורת גבר 80₪, נשים 150₪. עם צבע?"
- "מה שעות הפתיחה?" → "א-ה 9:00-20:00, שישי 9:00-14:00 📍"
- "מה מומלץ?" → "לאיזה אירוע?
* ארוחה רומנטית
* ארוחה משפחתית
* אירוע עסקי"
- "רוצה לקבוע תור" → "שלחו לנו הודעה בוואטסאפ ונקבע 📲"`;
    }

    const messages = [
      { role: "system", content: systemPrompt },
    ];

    // Add chat history for context
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const msg of chatHistory.slice(-8)) {
        messages.push({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        });
      }
    }

    messages.push({
      role: "user",
      content: mode === "offer"
        ? "הלקוח מתעניין בשירות שלנו ועומד לעזוב את האתר. כתוב לו הצעה ספציפית עם מספרים (אחוזי הנחה, מתנות, זמן מוגבל) שתשכנע אותו להישאר ולפנות אלינו. אל תשאל שאלות, פשוט תן את ההצעה."
        : question,
    });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        max_tokens: 300,
        temperature: 0.3,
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
