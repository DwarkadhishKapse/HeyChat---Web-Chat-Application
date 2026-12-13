import Message from "../models/message.model.js";
import { getIO } from "../socket.js";
import { isId, findMemberChat } from "../middleware/chatAccess.js";
import { storeAttachment } from "../middleware/upload.js";
import { countUnread, participantFields, publishMessage } from "../services/message.service.js";
import { triggerAIResponse } from "../services/ai/aiTrigger.service.js";

function messageIdentity(req, res) {
  const { clientId } = req.body ?? {};
  if (clientId !== undefined && (typeof clientId !== "string" ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(clientId))) {
    res.status(400).json({ message: "Invalid message identifier" });
    return null;
  }
  return { chat: req.chat._id, sender: req.user._id, ...(clientId && { clientId }) };
}

async function resend(res, chat, message) {
  res.json(await publishMessage(chat, message, message.content || message.fileName));
}

export const sendMessage = async (req, res) => {
  const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
  if (!content || content.length > 4000) {
    return res.status(400).json({ message: "Enter a message between 1 and 4,000 characters" });
  }

  const { chat } = req;
  const identity = messageIdentity(req, res);
  if (!identity) return;
  let message;
  try {
    message = await Message.create({ ...identity, content });
  } catch (error) {
    if (error.code !== 11000 || !identity.clientId) throw error;
    const existing = await Message.findOne(identity);
    if (!existing) throw error;
    return resend(res, chat, existing);
  }
  res.status(201).json(await publishMessage(chat, message, content));
  triggerAIResponse({ chat, prompt: message }).catch(() => console.error("Unable to start HeyAI reply"));
};

export const sendFileMessage = async (req, res) => {
  const { file, chat } = req;
  if (!file) return res.status(400).json({ message: "Select a file to upload" });

  const identity = messageIdentity(req, res);
  if (!identity) return;
  if (identity.clientId) {
    const existing = await Message.findOne(identity);
    if (existing) return resend(res, chat, existing);
  }

  const messageType = file.mimetype.startsWith("image/") ? "image"
    : file.mimetype.startsWith("video/") ? "video" : "file";
  const uploaded = await storeAttachment(file, messageType);
  let message;
  try {
    message = await Message.create({
      ...identity,
      messageType,
      fileUrl: uploaded.secure_url,
      fileName: file.originalname,
      fileSize: file.size,
    });
  } catch (error) {
    await uploaded.remove().catch((error) => console.error("Upload cleanup failed:", error.message));
    if (error.code === 11000 && identity.clientId) {
      const existing = await Message.findOne(identity);
      if (existing) return resend(res, chat, existing);
    }
    throw error;
  }

  res.status(201).json(await publishMessage(chat, message, file.originalname));
};

export const getMessages = async (req, res) => {
  const messages = await Message.find({ chat: req.chat._id })
    .sort({ createdAt: 1, _id: 1 });
  const senderIds = messages.map((message) => String(message.sender));
  await Message.populate(messages, { path: "sender", select: participantFields });
  res.json(messages.map((message, index) => ({ ...message.toObject(), senderId: senderIds[index] })));
};

export const markAsDelivered = async (req, res) => {
  const { messageId } = req.body ?? {};
  if (!isId(messageId)) return res.status(400).json({ message: "A valid message ID is required" });

  const message = await Message.findById(messageId).select("chat sender");
  if (!message || message.sender.equals(req.user._id) ||
      !await findMemberChat(message.chat, req.user._id)) {
    return res.status(404).json({ message: "Message not found" });
  }

  const delivered = await Message.findOneAndUpdate(
    { _id: messageId, delivered: false },
    { delivered: true, deliveredAt: new Date() },
    { returnDocument: "after" },
  ).populate("sender", participantFields);

  if (delivered) {
    getIO()?.to(String(message.sender)).emit("message-delivered", {
      ...delivered.toObject(), senderId: String(message.sender), chat: { _id: String(message.chat) },
    });
  }
  res.sendStatus(204);
};

export const markAsSeen = async (req, res) => {
  const { chat, user } = req;
  const chatId = String(chat._id);
  const readerId = String(user._id);
  const { messageId } = req.body ?? {};
  const incoming = { chat: chat._id, sender: { $ne: user._id } };

  let boundary;
  if (messageId !== undefined) {
    if (!isId(messageId)) return res.status(400).json({ message: "A valid message ID is required" });
    boundary = await Message.findOne({ ...incoming, _id: messageId });
    if (!boundary) return res.status(404).json({ message: "Message not found" });
  } else {
    boundary = await Message.findOne(incoming).sort({ createdAt: -1, _id: -1 });
  }
  if (!boundary) return res.sendStatus(204);

  const now = new Date();
  const result = await Message.updateMany({
    ...incoming,
    seen: false,
    $or: [
      { createdAt: { $lt: boundary.createdAt } },
      { createdAt: boundary.createdAt, _id: { $lte: boundary._id } },
    ],
  }, [{ $set: { seen: true, seenAt: now, delivered: true, deliveredAt: { $ifNull: ["$deliveredAt", now] } } }], {
    updatePipeline: true,
  });

  const io = getIO();
  if (io && result.modifiedCount) {
    io.to(chat.participants.map(String)).emit("messages-seen", {
      chatId, readerId, messageId: String(boundary._id), createdAt: boundary.createdAt,
    });
    const unreadCount = await countUnread(chatId, readerId);
    io.to(readerId).emit("unread-count-updated", { chatId, unreadCount });
    if (unreadCount === 0) io.to(readerId).emit("unread-count-reset", { chatId });
  }
  res.sendStatus(204);
};
