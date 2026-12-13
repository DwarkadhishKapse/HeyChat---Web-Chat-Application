import api from "./axios";

export async function getMessages(chatId, signal) {
  const res = await api.get("/messages/" + chatId, { signal });
  return res.data;
}

export async function sendMessage(data) {
  const res = await api.post("/messages", data);
  return res.data;
}

export async function sendFileMessage(chatId, file, clientId, onUploadProgress) {
  const form = new FormData();
  form.append("clientId", clientId);
  form.append("file", file);
  const res = await api.post("/messages/" + chatId + "/attachments", form, {
    timeout: 60000,
    onUploadProgress: ({ progress }) => onUploadProgress?.(progress ?? null),
  });
  return res.data;
}

export async function markAsDelivered(messageId) {
  await api.post("/messages/delivered", { messageId });
}

export async function markSeen(chatId, messageId) {
  await api.post("/messages/seen", { chatId, messageId });
}
