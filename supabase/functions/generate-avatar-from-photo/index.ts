// Generate stylized cartoon avatar from a user-uploaded photo using Lovable AI nano-banana
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { imageUrl, style } = await req.json();
    if (!imageUrl || typeof imageUrl !== "string") {
      return new Response(JSON.stringify({ error: "imageUrl is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const styleHint =
      style === "3d"
        ? "stylized 3D Pixar-like character avatar with soft cinematic lighting and vibrant colors"
        : "clean modern flat-style cartoon avatar illustration with smooth lines and vibrant colors";

    const prompt = `Create a ${styleHint} of THE EXACT SAME PERSON shown in the reference photo. This must be a faithful, recognizable likeness — preserve every identifying feature precisely:
- Exact face shape and proportions (jawline, cheekbones, chin, forehead)
- Exact eye shape, eye color, and eyebrow shape
- Exact nose shape and mouth/lip shape
- Exact skin tone and complexion
- Exact hair color, length, texture, parting and hairstyle
- Facial hair (beard/mustache/stubble) if present — same shape and density
- Glasses, earrings, or other accessories if present — same style
- Approximate age and gender of the person in the photo
- Same friendly natural expression as in the photo

Frame: head and shoulders, centered, facing forward, on a clean solid neutral light background suitable for a circular profile picture. High quality, professional avatar. Do NOT invent a different person — this must look unmistakably like the same individual from the reference image.`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-image-preview",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "יותר מדי בקשות, נסה שוב בעוד רגע" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "נגמרו הקרדיטים ל-Lovable AI. הוסף קרדיטים בהגדרות." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResp.text();
      console.error("AI gateway error:", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const generatedDataUrl: string | undefined = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const textReply: string | undefined = data?.choices?.[0]?.message?.content;

    if (!generatedDataUrl) {
      console.error("No image in response", JSON.stringify(data).slice(0, 500));
      // Detect common refusal reasons (e.g. logo instead of face photo)
      const reply = (textReply || "").toLowerCase();
      let userMsg = "ה-AI לא החזיר תמונה. נסה תמונה אחרת.";
      if (reply.includes("logo") || reply.includes("doesn't contain a person") || reply.includes("not a person") || reply.includes("no person")) {
        userMsg = "התמונה שהעלית לא מכילה פרצוף ברור (נראה שזה לוגו). העלה תמונת סלפי / פורטרט שלך כדי ליצור אווטר.";
      } else if (reply.includes("face") && (reply.includes("can't") || reply.includes("cannot") || reply.includes("unable"))) {
        userMsg = "ה-AI לא הצליח לזהות פרצוף בתמונה. נסה תמונה ברורה יותר של הפנים שלך.";
      }
      return new Response(JSON.stringify({ error: userMsg, fallback: true }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ imageDataUrl: generatedDataUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-avatar-from-photo error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
