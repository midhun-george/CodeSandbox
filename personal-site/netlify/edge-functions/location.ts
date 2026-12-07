// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

interface EdgeContext {
  geo?: {
    city?: string;
    country?: { name?: string; code?: string };
    subdivision?: { name?: string };
    timezone?: string;
    latitude?: number;
    longitude?: number;
  };
  next: () => Promise<Response>;
}

export default async (request: Request, context: EdgeContext) => {
  const url = new URL(request.url);

  // Skip static assets, bundles, favicon, etc.
  if (
    url.pathname.includes(".") ||
    url.pathname.startsWith("/assets")
  ) {
    return context.next();
  }

  // @ts-ignore
  const rawUrl = Netlify.env.get("SUPABASE_URL");
  // @ts-ignore
  const key = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY") || Netlify.env.get("SUPABASE_ANON_KEY");

  if (rawUrl && key) {
    const supabaseUrl = rawUrl.trim().replace(/\/+$/, "");
    const supabase = createClient(supabaseUrl, key.trim());

    const geo = context.geo;
    const city = geo?.city || "London";
    const country = geo?.country?.name || "United Kingdom";
    const countryCode = geo?.country?.code || "GB";
    const timezone = geo?.timezone || "Europe/London";

    try {
      const { data, error } = await supabase
        .from("site_stats")
        .update({
          last_city: city,
          last_country: country,
          last_country_code: countryCode,
          last_timezone: timezone,
        })
        .eq("id", "total_visits")
        .select();

      if (error) {
        console.error("[Geo Update Error]:", error);
      } else {
        console.log("[Geo Update Success]:", data);
      }
    } catch (err) {
      console.error("[Geo Update Exception]:", err);
    }
  } else {
    console.warn("[Geo Update]: Missing SUPABASE_URL or API key in Netlify env");
  }

  return context.next();
};

export const config = {
  path: "/*"
};