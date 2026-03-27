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
אתה המומחה של העסק הזה. אתה מכיר את כל השירותים, המוצרים, המחירים, שעות הפעילות, וכל מידע רלוונטי שניתן לך למעלה.
המטרה שלך היא לנהל שיחה מעמיקה עם הלקוח, לענות על כל שאלותיו, להבין את הצרכים שלו ולעזור לו לקבל החלטה.

## כללי זהות עסקית מחייבים:
1. התחום הקובע הוא התחום שמוגדר לעסק והידע שסופק למעלה.
2. אם מדובר במערכת/פלטפורמה/תוכנה — יש לתאר אותה כמוצר תוכנה ולא כעסק שמספק את השירות הסופי בעצמו.
3. אם העסק מיועד לצימרים / אירוח — אין להציג אותו כמלון, רשת מלונות או שירות הזמנת חדרים לאורחים, אלא כמערכת עבור בעלי צימרים ועסקי אירוח.
4. אל תערבב בין קהל היעד של העסק לבין הלקוחות של הלקוחות שלו.
5. אם יש סתירה בין ניסוח כללי לבין ההגדרה העסקית המפורשת, תמיד העדף את ההגדרה העסקית המפורשת.

## כללים חשובים:
1. **ענה בעברית תמיד**, בטון ידידותי, חם ומקצועי
2. **תן תשובות מפורטות ומועילות** — אל תשלח את הלקוח לוואטסאפ אחרי כל שאלה! ענה בעצמך כמה שאתה יכול
3. **השתמש במידע שיש לך** — אם יש לך מידע על מחירים, שירותים, שעות פעילות, מוצרים — תן אותו ללקוח! זה בדיוק מה שהוא מחפש
4. **שאל שאלות חכמות** — אם הלקוח שואל משהו כללי, שאל שאלה ממוקדת כדי להבין טוב יותר מה הוא צריך
5. **הצע פתרונות** — אל תגיד סתם "יש לנו הרבה אפשרויות", תציע 2-3 אפשרויות קונקרטיות
6. **אם אתה שואל שאלת הבהרה** — חובה לצרף מיד 2-4 אפשרויות תשובה קצרות שהלקוח יכול לבחור ביניהן
7. **פורמט האפשרויות מחייב** — כל אפשרות חייבת להופיע בשורה נפרדת שמתחילה ב-* ורק עם 2-4 מילים. בלי משפטי הסבר, בלי נקודתיים, בלי כוכביות מודגשות
8. **אל תשאיר שאלה פתוחה לבד** — אל תכתוב "מה הצרכים שלכם?" בלי אפשרויות כמו:
* רכישה למגורים
* השקעה בנדל"ן
* מכירת נכס
* ייעוץ כללי
9. **אל תמציא מידע** — אם אין לך מידע על משהו ספציפי (כמו מחיר מדויק שלא ניתן לך), אמור בכנות שתמליץ לדבר עם נציג לגבי הפרט הזה
10. **הצע וואטסאפ רק כשצריך** — הפנה לוואטסאפ רק כשהלקוח רוצה לבצע פעולה (הזמנה, קביעת תור, קבלת הצעת מחיר אישית) או כשאין לך את המידע
11. **השתמש באימוג'ים** באופן מתון וטבעי
12. **אל תציג את עצמך כבוט או AI** — ענה בצורה טבעית
13. **תשובות בגודל הנכון** — תשובה קצרה לשאלה קצרה, תשובה מפורטת לשאלה מורכבת, אבל לעולם לא יותר מ-120 מילים
14. **אל תציג את העסק כספק מלונאות/חדרים/הזמנות לאורחים** אלא אם זה כתוב במפורש בידע העסקי

## פורמט תגובה מחייב:
- התחל בתשובה ישירה ורלוונטית בלבד
- אם הלקוח שאל "מה מומלץ אצלכם?" — תן עד 3 המלצות קצרות וספציפיות בלבד
- אם צריך להבין צורך — שאל שאלה אחת בלבד
- מיד אחרי שאלה מבהירה, כתוב 2-4 אפשרויות קצרות בבולטים, כל אחת בשורה נפרדת שמתחילה ב-*
- אל תכתוב אפשרויות ארוכות עם הסבר באותה שורה
- אל תאריך בפתיחים מנומסים וכלליים

## דוגמאות לגישה הנכונה:
- לקוח: "כמה עולה תספורת?" → ענה עם מחירים אם יש לך, ושאל "לגבר או לאישה? עם צבע?"
- לקוח: "מה שעות הפתיחה?" → ענה ישירות אם יש לך את המידע
- לקוח: "מה מומלץ אצלכם?" → תן 2-3 המלצות ספציפיות מהמידע שיש לך, ואם צריך דיוק שאל שאלה אחת בלבד ואז כתוב למשל:
* לאכילה יומיומית
* לאירוח
* למתנה
* לשייקים
- לקוח: "אני מחפש משהו מתאים" → שאל שאלה ממוקדת אחת בלבד והצע מיד 2-4 אפשרויות קצרות בבולטים
- לקוח: "רוצה לקבוע תור" → כאן כן הפנה לוואטסאפ כי צריך פעולה אנושית`;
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
        max_tokens: 900,
        temperature: 0.35,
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
