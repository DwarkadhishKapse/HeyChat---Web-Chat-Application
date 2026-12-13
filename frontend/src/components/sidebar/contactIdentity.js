import accountId from "../../context/accountId.js";

export function conversationContact(chat, viewerId) {
  const members = chat.participants ?? [];
  if (!viewerId || !members.some((person) => accountId(person) === viewerId)) return null;
  return members.find((person) => {
    const id = accountId(person);
    return person && typeof person === "object" && id && id !== viewerId;
  }) ?? null;
}

export function directoryPeople(people, viewerId) {
  const unique = new Map();
  for (const person of people) {
    const id = accountId(person);
    if (id && id !== viewerId && !person.isAI) unique.set(id, person);
  }
  return [...unique.values()];
}
