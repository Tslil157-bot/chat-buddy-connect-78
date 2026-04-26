import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, extractContent } = await req.json();
    if (!url) throw new Error("URL is required");

    // Fetch website HTML
    const siteRes = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html",
      },
    });

    if (!siteRes.ok) throw new Error(`Failed to fetch site: ${siteRes.status}`);

    const html = await siteRes.text();

    // Extract relevant CSS/style info
    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    const styles: string[] = [];
    let match;
    while ((match = styleRegex.exec(html)) !== null) {
      styles.push(match[1]);
    }

    // Extract inline style attributes for color hints
    const inlineColors: string[] = [];
    const colorRegex = /(?:color|background|background-color|border-color)\s*:\s*([^;}"']+)/gi;
    while ((match = colorRegex.exec(html)) !== null) {
      inlineColors.push(match[1].trim());
    }

    // Extract CSS custom properties
    const varRegex = /--[\w-]+\s*:\s*([^;}"']+)/gi;
    const cssVars: string[] = [];
    while ((match = varRegex.exec(html)) !== null) {
      cssVars.push(`${match[0]}`);
    }

    // Extract meta theme-color
    const themeColorMatch = html.match(/<meta[^>]*name=["']theme-color["'][^>]*content=["']([^"']+)["']/i);
    const themeColor = themeColorMatch ? themeColorMatch[1] : null;

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const siteTitle = titleMatch ? titleMatch[1].trim() : "";

    // Extract meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const siteDescription = descMatch ? descMatch[1] : "";

    // Extract OG image / logo candidates
    const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
    const ogImage = ogImageMatch ? ogImageMatch[1] : null;

    // Try to find a logo - multiple strategies
    const logoMatches: string[] = [];
    // Strategy 1: img tags with logo/brand in class/id/alt (src after attribute)
    const logoRegex = /<img[^>]*(?:class|id|alt)[^>]*(?:logo|brand|header)[^>]*src=["']([^"']+)["']/gi;
    while ((match = logoRegex.exec(html)) !== null) {
      logoMatches.push(match[1]);
    }
    // Strategy 2: img tags with src before class/id/alt
    const logoRegex2 = /<img[^>]*src=["']([^"']+)["'][^>]*(?:class|id|alt)[^>]*(?:logo|brand|header)/gi;
    while ((match = logoRegex2.exec(html)) !== null) {
      logoMatches.push(match[1]);
    }
    // Strategy 3: img src containing "logo" in the filename/path
    const logoRegex3 = /<img[^>]*src=["']([^"']*logo[^"']*?)["']/gi;
    while ((match = logoRegex3.exec(html)) !== null) {
      logoMatches.push(match[1]);
    }
    // Strategy 4: link rel="icon" or link rel="apple-touch-icon"
    const faviconRegex = /<link[^>]*rel=["'](?:icon|apple-touch-icon|shortcut icon)["'][^>]*href=["']([^"']+)["']/gi;
    while ((match = faviconRegex.exec(html)) !== null) {
      logoMatches.push(match[1]);
    }
    // Strategy 5: SVG inside header/nav that might be a logo
    const svgLogoRegex = /<(?:header|nav)[^>]*>[\s\S]*?<img[^>]*src=["']([^"']+)["']/gi;
    while ((match = svgLogoRegex.exec(html)) !== null) {
      logoMatches.push(match[1]);
    }

    // Extract visible text content (first ~2000 chars for context)
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    let bodyText = "";
    if (bodyMatch) {
      bodyText = bodyMatch[1]
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 2000);
    }

    // Extract font-family declarations
    const fontRegex = /font-family\s*:\s*([^;}"']+)/gi;
    const fonts: string[] = [];
    while ((match = fontRegex.exec(html)) !== null) {
      fonts.push(match[1].trim());
    }
    // Google Fonts
    const gfontRegex = /fonts\.googleapis\.com\/css2?\?family=([^"'&]+)/gi;
    while ((match = gfontRegex.exec(html)) !== null) {
      fonts.push(decodeURIComponent(match[1]).replace(/\+/g, " "));
    }

    // Build context for AI
    const styleSnippet = styles.join("\n").slice(0, 4000);
    const uniqueColors = [...new Set(inlineColors)].slice(0, 50).join(", ");
    const varsSnippet = [...new Set(cssVars)].slice(0, 40).join("; ");
    const uniqueFonts = [...new Set(fonts)].slice(0, 10).join(", ");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("AI API key not configured");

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
            content: `You are a design and branding extraction expert. Given website data, extract the full design identity. Return ONLY a JSON object with these exact keys:
{
  "primary_color": "#...",
  "secondary_color": "#...",
  "background_color": "#...",
  "text_color": "#...",
  "business_name": "...",
  "welcome_message": "...",
  "exit_intent_message": "...",
  "idle_reminder_message": "...",
  "logo_url": "..." or null,
  "design_style": "..."
}

Rules:
- primary_color: The main brand/accent color (buttons, links, highlights) as hex
- secondary_color: A complementary accent color as hex
- background_color: The main page background color as hex
- text_color: The main body text color as hex
- business_name: The business/brand name extracted from the site (Hebrew if available)
- welcome_message: A friendly Hebrew welcome message for a chat widget, personalized with the business name, 1-2 sentences with emoji. Example: "שלום! 👋 ברוכים הבאים ל[שם העסק]. איך נוכל לעזור?"
- exit_intent_message: A DIFFERENT Hebrew message that appears when the visitor tries to leave the site. It should be persuasive, create urgency, and be specific to what the business offers. It must NOT be similar to the welcome_message. Include emoji. Examples: "רגע! ⏳ לפני שעוזבים - יש לנו מבצע מיוחד על [מוצר/שירות רלוונטי]!" or "לא לפספס! 🔥 הזמינו עכשיו וקבלו הנחה בלעדית"
- idle_reminder_message: A Hebrew sales-oriented opening question that invites the visitor to start shopping or choosing a product/service. It should feel like a salesperson greeting them and asking what they're looking for. Be specific to what the business sells. Include emoji. Examples: "מה תרצו להזמין היום? 🛒" or "איזה מוצר מעניין אתכם? 😊 יש לנו מבחר ענק!" or "מחפשים משהו ספציפי? 🔍 ספרו לנו ונעזור למצוא!"
- logo_url: Full absolute URL to the business logo if found. IMPORTANT: Try hard to find a logo - check the logo candidates list, OG image, and favicon. If a logo candidate or OG image is available, use it. Only return null if absolutely nothing is found. Prefer actual logo images over favicons.
- design_style: A brief Hebrew description of the site's design style (e.g. "מודרני ומינימליסטי עם פינות מעוגלות" or "חם ונעים עם צבעים טבעיים")
- Return ONLY the JSON object, no markdown, no explanation`
          },
          {
            role: "user",
            content: `Website URL: ${url}
Site Title: ${siteTitle}
Meta Description: ${siteDescription}
${themeColor ? `Meta theme-color: ${themeColor}` : ""}

Logo candidates: ${[...new Set(logoMatches)].slice(0, 8).join(", ") || "none found"}
OG Image: ${ogImage || "none"}
Favicon/Icons found: check logo candidates list above

Fonts used: ${uniqueFonts || "not detected"}

CSS Custom Properties found:
${varsSnippet}

Colors found in styles:
${uniqueColors}

CSS Styles (excerpt):
${styleSnippet}

Page text content (excerpt):
${bodyText.slice(0, 1000)}`
          }
        ],
        temperature: 0.2,
        max_tokens: 500,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      throw new Error(`AI request failed: ${errText}`);
    }

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse design data from AI response");

    const result = JSON.parse(jsonMatch[0]);

    // Validate color fields
    const hexRegex = /^#[0-9a-fA-F]{3,8}$/;
    const colorFields = ["primary_color", "secondary_color", "background_color", "text_color"];
    for (const key of colorFields) {
      if (!result[key] || !hexRegex.test(result[key])) {
        throw new Error(`Invalid color for ${key}: ${result[key]}`);
      }
    }

    // Resolve relative logo URL to absolute
    if (result.logo_url && !result.logo_url.startsWith("http")) {
      try {
        result.logo_url = new URL(result.logo_url, url).href;
      } catch {
        result.logo_url = null;
      }
    }

    // If extractContent mode, also generate AI context from the website content
    if (extractContent) {
      const contextRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
              content: `אתה מומחה בניתוח אתרים עסקיים. המשימה שלך: לחלץ את כל המידע השימושי מהאתר ולסכם אותו בעברית בצורה מסודרת.
חלץ את המידע הבא (אם קיים):
- שירותים / מוצרים שהעסק מציע (עם מחירים אם יש)
- שעות פעילות
- כתובת ומיקום
- מספרי טלפון
- מידע על החברה / אודות
- שאלות נפוצות (FAQ)
- הטבות / מבצעים
- יתרונות ייחודיים
- כל מידע רלוונטי אחר שלקוח עשוי לשאול

כתוב את הסיכום בעברית, בצורה מסודרת עם כותרות וסעיפים.
חשוב: אם מידע מסוים לא קיים באתר - פשוט דלג עליו לגמרי. אל תכתוב "מידע חסר" או "לא נמצא". כתוב רק מידע שבאמת מופיע באתר.

בסוף הסיכום, הוסף שורה אחרונה בפורמט הבא (חובה):
FOUND_FIELDS: services,hours,address,phone,about,faq
(רשום רק את השדות שבאמת נמצאו באתר, מופרדים בפסיקים. שמות השדות: services, hours, address, phone, about, faq)`
            },
            {
              role: "user",
              content: `תוכן האתר ${url}:\n\n${bodyText.slice(0, 4000)}\n\nכותרת: ${siteTitle}\nתיאור: ${siteDescription}`
            }
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      });

      if (contextRes.ok) {
        const contextData = await contextRes.json();
        let aiText = contextData.choices?.[0]?.message?.content || "";
        
        // Extract found_fields from the AI response
        const foundMatch = aiText.match(/FOUND_FIELDS:\s*(.+)/i);
        if (foundMatch) {
          result.found_fields = foundMatch[1].trim().split(",").map((f: string) => f.trim()).filter(Boolean);
          // Remove the FOUND_FIELDS line from the context
          aiText = aiText.replace(/\n*FOUND_FIELDS:.+/i, "").trim();
        } else {
          result.found_fields = [];
        }
        
        result.ai_context = aiText;
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
