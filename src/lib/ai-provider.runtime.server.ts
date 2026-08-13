import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createVertex } from "@ai-sdk/google-vertex";
import { createLovableGateway } from "@/lib/ai-gateway.server";
import { decryptApiKey, validateProviderModel } from "@/lib/ai-provider.server";
import { getSupabaseAdmin } from "@/integrations/supabase/client.server";

export async function createModelFromConfig(
  provider: string,
  apiKey: string | null,
  rawModelName: string,
  baseUrl?: string | null
) {
  const modelName = validateProviderModel(provider, rawModelName);
  const key = apiKey || process.env.GEMINI_API_KEY || process.env.LOVABLE_API_KEY || "";

  if (provider === "vertex") {
    const vertex = createVertex({
      project: process.env.GOOGLE_PROJECT_ID,
      location: process.env.GOOGLE_LOCATION || "us-central1",
    });
    return vertex(modelName);
  }

  if (provider === "lovable") {
    const gateway = createLovableGateway(key);
    return gateway(modelName);
  }

  if (provider === "openrouter") {
    const openrouter = createOpenAICompatible({
      name: "openrouter",
      baseURL: baseUrl || "https://openrouter.ai/api/v1",
      headers: {
        Authorization: `Bearer ${key}`,
      },
    });
    return openrouter(modelName);
  }

  if (provider === "openai") {
    const openai = createOpenAICompatible({
      name: "openai",
      baseURL: baseUrl || "https://api.openai.com/v1",
      headers: {
        Authorization: `Bearer ${key}`,
      },
    });
    return openai(modelName);
  }

  // Default to Gemini / OpenAI-compatible endpoint
  const geminiKey = key || process.env.GEMINI_API_KEY || "";
  const gemini = createOpenAICompatible({
    name: "gemini",
    baseURL: baseUrl || "https://generativelanguage.googleapis.com/v1beta/openai/",
    headers: {
      Authorization: `Bearer ${geminiKey}`,
    },
  });
  return gemini(modelName);
}

export async function resolveActiveAIProvider(options?: {
  tenantId?: string | null;
  providerId?: string;
}) {
  try {
    const db = getSupabaseAdmin();
    if (db) {
      let query = db.from("ai_provider_configs" as any).select("*").eq("enabled", true);
      if (options?.providerId) {
        query = query.eq("id", options.providerId);
      } else if (options?.tenantId) {
        query = query.eq("tenant_id", options.tenantId);
      }
      query = query.order("priority", { ascending: true }).limit(1);

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        const item = data[0];
        const key = decryptApiKey(item.api_key);
        const model = await createModelFromConfig(item.provider, key, item.model, item.base_url);
        return {
          model,
          provider: item.provider,
          modelName: item.model,
          source: "database" as const,
        };
      }
    }
  } catch (err) {
    console.warn("Failed to resolve AI provider from database, falling back to env:", err);
  }

  // Fallback to Gemini env
  const defaultKey = process.env.GEMINI_API_KEY || "";
  const model = await createModelFromConfig("gemini", defaultKey, "gemini-2.5-flash");
  return {
    model,
    provider: "gemini" as const,
    modelName: "gemini-2.5-flash",
    source: "env" as const,
  };
}
