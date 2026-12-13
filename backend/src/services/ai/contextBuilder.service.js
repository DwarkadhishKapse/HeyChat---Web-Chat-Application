import Message from "../../models/message.model.js";

const systemPrompt = "You are HeyAI, a helpful chat assistant. Keep replies concise, use short paragraphs, and format with Markdown where it improves readability.";

export async function buildAIContext(chatId, prompt) {
  const messages = await Message.find({
    chat: chatId,
    content: { $exists: true, $ne: "" },
    $or: [
      { createdAt: { $lt: prompt.createdAt } },
      { createdAt: prompt.createdAt, _id: { $lte: prompt._id } },
    ],
  }).sort({ createdAt: -1, _id: -1 }).limit(20).populate("sender", "isAI");

  return [
    { role: "system", content: systemPrompt },
    ...messages.reverse().filter((message) => message.sender).map((message) => ({
      role: message.sender.isAI ? "assistant" : "user",
      content: message.content,
    })),
  ];
}
