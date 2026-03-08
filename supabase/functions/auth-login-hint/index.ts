import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Backend auth service is not configured");
    }

    const { email } = await req.json();
    const normalizedEmail = String(email ?? "").trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      return new Response(JSON.stringify({ oauth_provider: null }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // We only need a lightweight hint for UX messaging.
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });

    if (error) {
      console.error("auth-login-hint listUsers error:", error.message);
      return new Response(JSON.stringify({ oauth_provider: null }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const matchedUser = data.users.find((user) => (user.email ?? "").toLowerCase() === normalizedEmail);

    if (!matchedUser) {
      return new Response(JSON.stringify({ oauth_provider: null }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const identityProviders = (matchedUser.identities ?? [])
      .map((identity) => identity.provider)
      .filter((provider): provider is string => Boolean(provider));

    const appProviders = Array.isArray(matchedUser.app_metadata?.providers)
      ? matchedUser.app_metadata.providers.filter((provider): provider is string => typeof provider === "string")
      : [];

    const mergedProviders = Array.from(new Set([...identityProviders, ...appProviders]));
    const hasEmailPassword = mergedProviders.includes("email");
    const oauthProvider = mergedProviders.find((provider) => provider !== "email") ?? null;

    return new Response(
      JSON.stringify({ oauth_provider: hasEmailPassword ? null : oauthProvider }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("auth-login-hint error:", error);
    return new Response(JSON.stringify({ oauth_provider: null }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
