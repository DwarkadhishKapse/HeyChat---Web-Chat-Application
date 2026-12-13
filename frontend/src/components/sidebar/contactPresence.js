import accountId from "../../context/accountId.js";

export default function contactPresence(contact, onlineUsers) {
  const id = accountId(contact);
  if (!id || contact.isAI || !onlineUsers) return null;
  return onlineUsers.has(id) ? "Online" : "Offline";
}
