import Chat from "../models/chat.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { isId } from "../middleware/chatAccess.js";
import { countUnread, participantFields } from "../services/message.service.js";
import { getIO } from "../socket.js";
import { heyAIUser } from "../utils/heyAIUser.js";

async function getDirectChat(userId, otherUser) {
  const participants = [userId, otherUser._id];
  const existing = await Chat.findOne({
    isGroupChat: false,
    participants: { $size: 2, $all: participants },
  }).populate("participants", participantFields);
  if (existing) return existing;

  const directKey = participants.map(String).sort().join(":");
  try {
    return await Chat.findOneAndUpdate({ directKey }, {
      $setOnInsert: {
        participants,
        isGroupChat: false,
        ...(otherUser.isAI && { lastMessage: "HeyAI is ready", lastMessageAt: new Date() }),
      },
    }, { upsert: true, returnDocument: "after" }).populate("participants", participantFields);
  } catch (error) {
    if (error.code !== 11000) throw error;
    return Chat.findOne({ directKey }).populate("participants", participantFields);
  }
}

export const createOrGetChat = async (req, res) => {
  const { userId } = req.body ?? {};
  if (!isId(userId) || req.user._id.equals(userId)) {
    return res.status(400).json({ message: "Select another user to start a chat" });
  }

  const recipient = await User.findById(userId).select("isAI");
  if (!recipient) return res.status(404).json({ message: "User not found" });
  const chat = await getDirectChat(req.user._id, recipient);
  if (!chat) return res.status(404).json({ message: "Conversation no longer exists" });

  const senderId = String(req.user._id);
  const recipientId = String(recipient._id);
  const summary = chat.toJSON();
  const io = getIO();
  const notifyRecipient = io && !recipient.isAI;
  const [senderUnread, recipientUnread] = await Promise.all([
    countUnread(chat._id, senderId),
    notifyRecipient ? countUnread(chat._id, recipientId) : 0,
  ]);

  res.json({ ...summary, unreadCount: { [senderId]: senderUnread } });
  if (notifyRecipient) {
    io.to(recipientId).emit("chat-updated", { ...summary, unreadCount: { [recipientId]: recipientUnread } });
  }
};

export const getMyChats = async (req, res) => {
  const userId = req.user._id;
  const heyAI = await heyAIUser();
  await getDirectChat(userId, heyAI);

  const chats = await Chat.find({ participants: { $all: [userId], $elemMatch: { $ne: userId } } })
    .populate("participants", participantFields)
    .sort({ lastMessageAt: -1, createdAt: -1 });
  const counts = await Message.aggregate([
    { $match: { chat: { $in: chats.map((chat) => chat._id) }, seen: false, sender: { $ne: userId } } },
    { $group: { _id: "$chat", count: { $sum: 1 } } },
  ]);
  const unread = new Map(counts.map(({ _id, count }) => [String(_id), count]));
  res.json(chats.map((chat) => ({
    ...chat.toJSON(),
    unreadCount: { [String(userId)]: unread.get(String(chat._id)) ?? 0 },
  })));
};
