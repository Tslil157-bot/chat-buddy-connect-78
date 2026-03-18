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
    const { url } = await req.json();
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

    // Extract relevant CSS/style info (limit to reasonable size for AI)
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

    // Build context for AI - truncate to avoid token limits
    const styleSnippet = styles.join("\n").slice(0, 4000);
    const uniqueColors = [...new Set(inlineColors)].slice(0, 50).join(", ");
    const varsSnippet = [...new Set(cssVars)].slice(0, 40).join("; ");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("AI API key not configured");

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          {
            role: "system",
            content: `You are a design color extraction expert. Given website CSS data, extract the main color palette used by the site. Return ONLY a JSON object with these exact keys, all values as hex color codes:
{
  "primary_color": "#...",
  "secondary_color": "#...",
  "background_color": "#...",
  "text_color": "#..."
}

Rules:
- primary_color: The main brand/accent color (buttons, links, highlights)
- secondary_color: A complementary accent color (hover states, secondary buttons)
- background_color: The main page background color
- text_color: The main body text color
- Return ONLY the JSON object, no markdown, no explanation`
          },
          {
            role: "user",
            content: `Website URL: ${url}
${themeColor ? `Meta theme-color: ${themeColor}` : ""}

CSS Custom Properties found:
${varsSnippet}

Colors found in styles:
${uniqueColors}

CSS Styles (excerpt):
${styleSnippet}`
          }
        ],
        temperature: 0.1,
        max_tokens: 200,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      throw new Error(`AI request failed: ${errText}`);
    }

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from response (handle possible markdown wrapping)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse color data from AI response");

    const colors = JSON.parse(jsonMatch[0]);

    // Validate all required fields exist and are hex colors
    const hexRegex = /^#[0-9a-fA-F]{3,8}$/;
    const required = ["primary_color", "secondary_color", "background_color", "text_color"];
    for (const key of required) {
      if (!colors[key] || !hexRegex.test(colors[key])) {
        throw new Error(`Invalid color for ${key}: ${colors[key]}`);
      }
    }

    return new Response(JSON.stringify(colors), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
