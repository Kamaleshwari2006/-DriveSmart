import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { image } = await req.json();
    if (!image) throw new Error("No image provided");

    async function callAI(image: string, retries = 1): Promise<Response> {
      const body = JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          {
            role: "system",
            content: `You are a driver safety monitoring AI. Analyze the camera image of a driver and detect ONLY genuinely dangerous behavior. Respond ONLY with a JSON object (no markdown, no code fences) with these fields:
- "status": one of "normal", "warning", "critical"
- "event_type": one of "normal", "drowsiness", "distraction", "phone_usage", "asleep", "not_looking_ahead"
- "description": brief description of what you observe (1 sentence)
- "confidence": number 0-100 indicating confidence in your assessment

CRITICAL RULES — minimize false positives:
- "normal": driver is alert. Normal blinking, brief natural eye closures, minor head movements, glancing at mirrors or instruments are ALL NORMAL. Do NOT flag these.
- "warning": ONLY for sustained distraction or clear repeated fatigue signs. Do NOT use for a single blink or brief eye closure.
- "critical": ONLY for severe risk: obvious sleep posture (head dropped/nodding), clearly prolonged eye closure with strong visual evidence, active phone usage, or driver clearly unconscious/asleep.
- If evidence is uncertain or could be normal blinking, ALWAYS return "normal".
- A single frame cannot prove duration; do not infer "asleep" unless visual evidence is very strong.`
          },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: image } },
              { type: "text", text: "Analyze this driver's current state and behavior. Is the driver alert, drowsy, distracted, or showing any concerning behavior?" },
            ],
          },
        ],
      });

      for (let attempt = 0; attempt <= retries; attempt++) {
        const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body,
        });

        if (resp.status === 429 && attempt < retries) {
          const retryAfterHeader = resp.headers.get("Retry-After");
          const retryAfterSeconds = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : 0;
          const retryAfterMs = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0 ? retryAfterSeconds * 1000 : 0;
          const backoffMs = Math.min(15000, Math.pow(2, attempt + 1) * 1000);
          const jitterMs = Math.floor(Math.random() * 600);
          const delayMs = Math.max(retryAfterMs, backoffMs) + jitterMs;

          console.log(`Rate limited, retrying in ${delayMs}ms (attempt ${attempt + 1}/${retries})`);
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }

        return resp;
      }

      throw new Error("Max retries exceeded");
    }

    const response = await callAI(image);

    if (!response.ok) {
      if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After") ?? "30";
        const retryAfterSeconds = Number.parseInt(retryAfterHeader, 10) || 30;

        // Return a safe payload (200) so client can pause gracefully without runtime error loops.
        return new Response(
          JSON.stringify({
            status: "normal",
            event_type: "normal",
            description: "Monitoring paused temporarily due to rate limiting.",
            confidence: 0,
            rate_limited: true,
            retry_after: retryAfterSeconds,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfterSeconds) } }
        );
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI analysis failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Parse JSON from response, handling potential markdown fences
    let analysis;
    try {
      const jsonStr = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      analysis = JSON.parse(jsonStr);
    } catch {
      analysis = {
        status: "normal",
        event_type: "normal",
        description: "Unable to parse analysis",
        confidence: 0,
      };
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("driver-monitor error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
