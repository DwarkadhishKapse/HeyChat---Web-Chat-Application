import Message from "../../models/message.model.js";
import User from "../../models/user.model.js";
import { getIO } from "../../socket.js";
import { publishMessage } from "../message.service.js";
import { buildAIContext } from "./contextBuilder.service.js";
import { GeminiError, getAIReply } from "./gemini.service.js";

const pending = new Map();

export async function triggerAIResponse({ chat, prompt }) {
  const bot = await User.findOne({ _id: { $in: chat.participants }, isAI: true }).select("_id");
  if (!bot) return;

  const chatId = String(chat._id);
  const room = getIO()?.to(chat.participants.map(String));
  const active = pending.get(chatId) ?? 0;
  pending.set(chatId, active + 1);
  if (!active) room?.emit("ai-typing-start", { chatId });

  try {
    const context = await buildAIContext(chatId, prompt);
    const content = await getAIReply(context);
    if (!content) return;

    const message = await Message.create({
      chat: chatId, sender: bot._id, content, delivered: true, deliveredAt: new Date(),
    });
    await publishMessage(chat, message, content);
  } catch (error) {
    const code = error instanceof GeminiError ? error.code : "INTERNAL_ERROR";
    console.warn("HeyAI reply failed:", code);
    const message = {
      NOT_CONFIGURED: "HeyAI is unavailable because its server key is missing.",
      API_KEY_INVALID: "HeyAI could not authenticate with Gemini.",
      HTTP_401: "HeyAI could not authenticate with Gemini.",
      HTTP_403: "Gemini denied access to this model or project.",
      HTTP_404: "This Gemini model is unavailable for the configured project.",
      HTTP_429: "HeyAI has reached its Gemini request limit. Try again later.",
      PROMPT_BLOCKED: "Gemini could not respond to that message.",
      TIMEOUT: "HeyAI took too long to respond. Try again.",
    }[code] ?? "HeyAI is temporarily unavailable. Try again.";
    room?.emit("ai-error", { chatId, message });
  } finally {
    const remaining = pending.get(chatId) - 1;
    if (remaining) {
      pending.set(chatId, remaining);
    } else {
      pending.delete(chatId);
      room?.emit("ai-typing-stop", { chatId });
    }
  }
}
