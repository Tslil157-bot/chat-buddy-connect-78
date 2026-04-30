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

    // Photo-faithful styles. We bias toward "semi-realistic" because cartoon
    // styles tend to drift away from the real face. The user wants the avatar
    // to actually look like them.
    const styleHint =
      style === "3d"
        ? "high-quality semi-realistic 3D character portrait with soft cinematic studio lighting, very subtle stylization (do NOT exaggerate features, do NOT make it look like a generic cartoon)"
        : "polished semi-realistic digital portrait illustration with very subtle stylization, soft studio lighting, true-to-life proportions";

    const prompt = `IDENTITY-PRESERVING PORTRAIT TASK.

You are given ONE reference photo of a real person. Generate a ${styleHint} of THE EXACT SAME PERSON.

This is NOT a creative reinterpretation. The output MUST be instantly recognizable as the same individual to anyone who knows them. Do not invent a new person. Do not generalize. Do not make them look younger, older, slimmer, or more "idealized" than the photo.

Lock these features EXACTLY as in the reference (measure them carefully before drawing):
1. Face shape & proportions: jawline width, chin shape (round/square/pointed/cleft), cheekbone height and prominence, forehead height and width, overall face length-to-width ratio.
2. Eyes: exact eye shape (almond/round/hooded/monolid), eye spacing, eye color, eyelid type, eyebrow shape, thickness, color and arch.
3. Nose: exact bridge width, nose length, tip shape, nostril shape.
4. Mouth & lips: exact lip thickness (upper vs lower), mouth width, philtrum, natural resting expression.
5. Skin: exact skin tone, undertone, freckles, moles, scars, wrinkles, dimples — keep them.
6. Hair: exact color (including grays/highlights), length, texture (straight/wavy/curly/coily), volume, parting side, hairline shape, sideburns. If bald or balding — keep it.
7. Facial hair: exact beard/mustache/stubble shape, density, color, and edges. If clean-shaven — keep clean-shaven.
8. Accessories visible in the photo: glasses (same frame style, shape and color), earrings, piercings, hats, head coverings — include them. If none — do NOT add any.
9. Apparent age and gender: match the photo, do not shift.
10. Build: shoulder width and neck thickness should match.

Composition:
- Head and shoulders, centered, facing roughly forward (3/4 view OK if it matches the source).
- Friendly natural expression similar to the source (a soft, warm smile is fine).
- Clean solid neutral light background (off-white / very light gray) suitable for a circular profile picture.
- Sharp focus on the face. No text, no watermark, no logo, no border, no frame.

If the reference photo is low quality, infer carefully from what is visible — but never replace features with generic ones. When in doubt, stay closer to the photo, not further from it.`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-pro-image-preview",
        messages: [
          {
            role: "user",
            content: [
              // Image first — generally improves identity grounding for image-edit models.
              { type: "image_url", image_url: { url: imageUrl } },
              { type: "text", text: prompt },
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
