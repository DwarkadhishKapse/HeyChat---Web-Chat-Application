const defaultModel = "gemini-3.5-flash-lite";
const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/";

export class GeminiError extends Error {
  constructor(code) {
    super("Gemini request failed (" + code + ")");
    this.code = code;
  }
}

export async function getAIReply(context) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new GeminiError("NOT_CONFIGURED");

  const model = process.env.GEMINI_MODEL?.trim() || defaultModel;
  const system = context.find((turn) => turn.role === "system")?.content;
  const contents = [];
  for (const turn of context) {
    if (turn.role === "system" || !turn.content) continue;
    const role = turn.role === "assistant" ? "model" : "user";
    const previous = contents.at(-1);
    if (!previous && role === "model") continue;
    if (previous?.role === role) previous.parts.push({ text: turn.content });
    else contents.push({ role, parts: [{ text: turn.content }] });
  }
  if (contents.at(-1)?.role !== "user") throw new GeminiError("NO_USER_MESSAGE");

  let response;
  try {
    response = await fetch(endpoint + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents,
        ...(system && { systemInstruction: { parts: [{ text: system }] } }),
        generationConfig: { maxOutputTokens: 1024, thinkingConfig: { thinkingLevel: "minimal" } },
      }),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    throw new GeminiError(error.name === "TimeoutError" ? "TIMEOUT" : "NETWORK_ERROR");
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const reason = payload?.error?.details?.find((detail) => detail.reason === "API_KEY_INVALID")?.reason;
    throw new GeminiError(reason || "HTTP_" + response.status);
  }

  const payload = await response.json().catch(() => null);
  if (payload?.promptFeedback?.blockReason) throw new GeminiError("PROMPT_BLOCKED");
  const parts = payload?.candidates?.[0]?.content?.parts ?? [];
  const reply = parts.filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text).join("").trim();
  if (!reply) throw new GeminiError("EMPTY_RESPONSE");
  return reply;
}
