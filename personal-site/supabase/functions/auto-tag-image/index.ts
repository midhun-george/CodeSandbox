import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  try {
    const { record } = await req.json();
    const imageUrl = record.image_url;

    if (!imageUrl) {
      return new Response("No image URL found", { status: 400 });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this image and return a JSON object with: 'tags' (array of 5-8 descriptive string tags), 'alt_text' (accessible 1-sentence image description), and 'caption' (a creative 1-sentence portfolio caption). Return strictly valid JSON."
              },
              {
                type: "image_url",
                image_url: { url: imageUrl }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    const aiData = await response.json();

    if (!response.ok) {
      throw new Error(aiData.error?.message || "Failed to analyze image with OpenAI");
    }

    const content = JSON.parse(aiData.choices[0].message.content);
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { error } = await supabaseAdmin
      .from("images")
      .update({
        tags: content.tags,
        alt_text: content.alt_text,
        caption: record.caption || content.caption
      })
      .eq("id", record.id);

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, data: content }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});