import assert from "node:assert/strict";
import { test } from "node:test";
import { sessionAccount } from "../src/context/accountId.js";
import { conversationIdOf, isOwnMessage } from "../src/components/chat/messageIdentity.js";
import { conversationContact, directoryPeople } from "../src/components/sidebar/contactIdentity.js";
import contactPresence from "../src/components/sidebar/contactPresence.js";

const suku = { id: "suku-id", name: "Suku" };
const smith = { _id: "smith-id", name: "Smith" };
const heyAI = { _id: "assistant-id", name: "HeyAI", isAI: true };

test("a legacy login profile is ready for chat before the session is restored", () => {
  const viewer = sessionAccount(suku);
  const restored = sessionAccount({ _id: viewer._id, name: viewer.name });
  assert.equal(viewer._id, "suku-id");
  assert.deepEqual(viewer, restored);
  assert.throws(() => sessionAccount({ name: "No account ID" }));
});

test("history, send responses, and live messages agree on which side to use", () => {
  const viewer = sessionAccount(suku);
  for (const message of [
    { sender: suku, chat: "chat-id" },
    { sender: viewer._id, chat: { _id: "chat-id" } },
    { senderId: viewer._id, sender: null, chat: { id: "chat-id" } },
  ]) {
    assert.equal(isOwnMessage(message, viewer._id), true);
    assert.equal(conversationIdOf(message), "chat-id");
  }
  assert.equal(isOwnMessage({ sender: smith }, viewer._id), false);
  assert.equal(isOwnMessage({ sender: null }, ""), false);
});

test("the sidebar uses the peer's identity and hides legacy self chats", () => {
  const chat = { participants: [suku, smith] };
  assert.equal(conversationContact(chat, "suku-id"), smith);
  assert.equal(conversationContact(chat, "smith-id"), suku);
  assert.equal(conversationContact(chat, "unrelated"), null);
  assert.equal(conversationContact({ participants: [suku, suku] }, "suku-id"), null);
  assert.equal(conversationContact({ participants: [suku, heyAI] }, "suku-id"), heyAI);
});

test("the people picker excludes the viewer and HeyAI and deduplicates accounts", () => {
  assert.deepEqual(directoryPeople([suku, { ...suku, _id: suku.id }, smith, heyAI, null], "suku-id"), [smith]);
  assert.deepEqual(directoryPeople([suku, smith, heyAI], "smith-id"), [suku]);
});

test("presence distinguishes a disconnected viewer from an offline contact", () => {
  assert.equal(contactPresence(smith, null), null);
  assert.equal(contactPresence(smith, new Set()), "Offline");
  assert.equal(contactPresence(smith, new Set(["smith-id"])), "Online");
  assert.equal(contactPresence(heyAI, new Set(["assistant-id"])), null);
});
