import api from "./axios";

export async function createChat(userId) {
  const res = await api.post("/chats", { userId });
  return res.data;
}

export async function getMyChats(signal) {
  const res = await api.get("/chats", { signal });
  return res.data;
}
