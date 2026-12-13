import Message from "../../models/message.model.js";
import User from "../../models/user.model.js";
import { getIO } from "../../socket.js";
import { publishMessage } from "../message.service.js";
import { buildAIContext } from "./contextBuilder.service.js";
import { getAIReply } from "./gemini.service.js";

const pending = new Map();

export async function triggerAIResponse({ chat }) {
  const bot = await User.findOne({ _id: { $in: chat.participants }, isAI: true }).select("_id");
  if (!bot) return;

  const chatId = String(chat._id);
  const room = getIO()?.to(chat.participants.map(String));
  const active = pending.get(chatId) ?? 0;
  pending.set(chatId, active + 1);
  if (!active) room?.emit("ai-typing-start", { chatId });

  try {
    const context = await buildAIContext(chatId);
    if (!context.length) return;
    const content = await getAIReply(context);
    if (!content) return;

    const message = await Message.create({
      chat: chatId, sender: bot._id, content, delivered: true, deliveredAt: new Date(),
    });
    await publishMessage(chat, message, content);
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
