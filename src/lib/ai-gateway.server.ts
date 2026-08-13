import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function createLovableGateway(apiKey?: string) {
  const key = apiKey || process.env.LOVABLE_API_KEY || process.env.GEMINI_API_KEY || "";
  
  const provider = createOpenAICompatible({
    name: "lovable-gateway",
    baseURL: process.env.LOVABLE_GATEWAY_URL || "https://generativelanguage.googleapis.com/v1beta/openai/",
    headers: {
      Authorization: `Bearer ${key}`,
    },
  });

  return (modelId: string) => {
    // Map model names if necessary
    const mappedModelId = modelId.includes("gemini")
      ? modelId.replace("google/", "").replace("gemini-3-flash-preview", "gemini-2.5-flash")
      : modelId;
    return provider(mappedModelId);
  };
}
