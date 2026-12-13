import accountId from "../../context/accountId.js";

export const senderIdOf = (message) => accountId(message.senderId) || accountId(message.sender);

export function isOwnMessage(message, viewerId) {
  return Boolean(viewerId) && senderIdOf(message) === viewerId;
}

export const conversationIdOf = (message) => accountId(message.chat);
