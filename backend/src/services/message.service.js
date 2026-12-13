import Chat from "../models/chat.model.js";
import Message from "../models/message.model.js";
import { getIO } from "../socket.js";

export const participantFields = "name avatar isAI";

export function countUnread(chatId, userId) {
  return Message.countDocuments({ chat: chatId, seen: false, sender: { $ne: userId } });
}

export async function publishMessage(chat, message, preview) {
  const chatId = String(chat._id);
  const senderId = String(message.sender);
  const updated = await Chat.findOneAndUpdate(
    { _id: chatId, $or: [{ lastMessageAt: { $lte: message.createdAt } }, { lastMessageAt: null }] },
    { lastMessage: preview, lastMessageAt: message.createdAt },
    { returnDocument: "after" },
  ).populate("participants", participantFields);
  const summary = updated ?? await Chat.findById(chatId).populate("participants", participantFields);

  await message.populate("sender", participantFields);
  const payload = { ...message.toObject(), senderId, chat: { _id: chatId } };
  const io = getIO();

  if (io && summary) {
    const recipients = summary.participants.filter((participant) => participant && !participant.isAI);
    const counts = await Promise.all(recipients.map(async (participant) => {
      const userId = String(participant._id);
      return { userId, unreadCount: await countUnread(chatId, userId) };
    }));
    for (const { userId, unreadCount } of counts) {
      const room = io.to(userId);
      room.emit("chat-updated", { ...summary.toJSON(), unreadCount: { [userId]: unreadCount } });
      if (userId !== senderId) room.emit("unread-count-updated", { chatId, unreadCount });
      room.emit("new-message", payload);
    }
  }
  return payload;
}
