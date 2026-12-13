import mongoose from "mongoose";
import Chat from "../models/chat.model.js";

export const isId = (value) =>
  typeof value === "string" && mongoose.isObjectIdOrHexString(value);

export function findMemberChat(chatId, userId) {
  return Chat.findOne({ _id: chatId, participants: userId });
}

export async function requireChatMember(req, res, next) {
  const chatId = req.params.chatId ?? req.body?.chatId;
  if (!isId(chatId)) {
    return res.status(400).json({ message: "A valid chat ID is required" });
  }

  const chat = await findMemberChat(chatId, req.user._id);
  if (!chat) return res.status(404).json({ message: "Chat not found" });
  req.chat = chat;
  next();
}
