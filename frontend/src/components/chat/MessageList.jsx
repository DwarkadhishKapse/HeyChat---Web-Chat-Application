import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getMessages, sendMessage, sendFileMessage, markSeen } from "../../api/message.api";
import { useAuth } from "../../context/useAuth";
import accountId from "../../context/accountId";
import { conversationIdOf, isOwnMessage } from "./messageIdentity";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import ImageModal from "./ImageModal";
import VideoModal from "./VideoModal";
import socket from "../../socket";

function compareMessages(a, b) {
  return a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id);
}

function mergeMessages(previous, next) {
  const byId = new Map(previous.map((message) => [message._id, message]));
  for (const message of next) {
    const existing = byId.get(message._id);
    byId.set(message._id, {
      ...existing,
      ...message,
      delivered: Boolean(existing?.delivered || message.delivered),
      seen: Boolean(existing?.seen || message.seen),
    });
  }
  return [...byId.values()].sort(compareMessages);
}

export default function MessageList({ chatId }) {
  const { user } = useAuth();
  const userId = accountId(user);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const [aiError, setAiError] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [connection, setConnection] = useState(0);
  const [visible, setVisible] = useState(() => !document.hidden);
  const listRef = useRef(null);
  const atBottom = useRef(true);
  const unread = messages.findLast((message) => !isOwnMessage(message, userId) && !message.seen);

  useEffect(() => {
    let request;
    let typingTimeout;
    async function refresh() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const data = await getMessages(chatId, controller.signal);
        if (controller.signal.aborted) return;
        setMessages((previous) => mergeMessages(previous, data));
        setError("");
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.response?.data?.message || "Couldn’t load messages.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    const join = () => {
      socket.emit("join-chat", chatId);
      refresh();
    };
    const onConnect = () => {
      setConnection((value) => value + 1);
      join();
    };
    const onMessage = (message) => {
      if (conversationIdOf(message) === chatId) setMessages((previous) => mergeMessages(previous, [message]));
    };
    const onDelivered = (message) => {
      if (conversationIdOf(message) === chatId) setMessages((previous) => mergeMessages(previous, [message]));
    };
    const onSeen = (receipt) => {
      if (receipt.chatId !== chatId || receipt.readerId === userId) return;
      setMessages((previous) => previous.map((message) =>
        isOwnMessage(message, userId) && (!receipt.createdAt || compareMessages(message, { _id: receipt.messageId, createdAt: receipt.createdAt }) <= 0)
          ? { ...message, seen: true, delivered: true }
          : message,
      ));
    };
    const onTyping = (event) => {
      if (event.chatId !== chatId) return;
      setTyping(event.username);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTyping(""), 3500);
    };
    const onStopTyping = (event) => { if (event.chatId === chatId) setTyping(""); };
    const onAiStart = (event) => {
      if (event.chatId !== chatId) return;
      setAiError("");
      setAiTyping(true);
    };
    const onAiStop = (event) => { if (event.chatId === chatId) setAiTyping(false); };
    const onAiError = (event) => { if (event.chatId === chatId) setAiError(event.message); };
    const onDisconnect = () => { setTyping(""); setAiTyping(false); };
    const handlers = {
      connect: onConnect, disconnect: onDisconnect, "new-message": onMessage,
      "message-delivered": onDelivered, "messages-seen": onSeen,
      typing: onTyping, stopTyping: onStopTyping, "ai-typing-start": onAiStart, "ai-typing-stop": onAiStop, "ai-error": onAiError,
    };
    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    if (socket.connected) join();
    else refresh();

    return () => {
      request?.abort();
      clearTimeout(typingTimeout);
      Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
      if (socket.connected) socket.emit("leave-chat", chatId);
    };
  }, [chatId, userId, attempt]);

  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const unreadId = unread?._id;
  const unreadAt = unread?.createdAt;
  useEffect(() => {
    if (!visible || !unreadId) return;
    let active = true;
    markSeen(chatId, unreadId).then(() => {
      if (!active) return;
      setMessages((previous) => previous.map((message) =>
        !isOwnMessage(message, userId) && compareMessages(message, { _id: unreadId, createdAt: unreadAt }) <= 0
          ? { ...message, seen: true, delivered: true }
          : message,
      ));
    }).catch(() => {});
    return () => { active = false; };
  }, [chatId, userId, visible, unreadId, unreadAt, attempt, connection]);

  useLayoutEffect(() => {
    if (atBottom.current && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, typing, aiTyping, aiError]);

  async function send(text, file, clientId, onUploadProgress) {
    const message = file ? await sendFileMessage(chatId, file, clientId, onUploadProgress)
      : await sendMessage({ chatId, content: text, clientId });
    atBottom.current = true;
    setMessages((previous) => mergeMessages(previous, [message]));
  }

  return (
    <>
      <div ref={listRef} onScroll={(event) => {
        const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
        atBottom.current = scrollHeight - scrollTop - clientHeight < 80;
      }} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4 sm:px-6" aria-label="Messages">
        {loading && <p role="status" className="m-auto text-sm text-zinc-400">Loading messages…</p>}
        {error && <p role="alert" className="p-3 text-sm text-rose-300">{error} <button type="button" onClick={() => setAttempt((value) => value + 1)} className="underline">Retry</button></p>}
        {!loading && !error && messages.length === 0 && <p className="m-auto text-sm text-zinc-400">No messages yet. Say hello.</p>}
        {messages.map((message) => (
          <MessageBubble key={message._id} message={message}
            time={new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            isOwn={isOwnMessage(message, userId)} delivered={message.delivered} seen={message.seen}
            onImageClick={(url) => setPreview({ type: "image", url })}
            onVideoClick={(url) => setPreview({ type: "video", url })}
          />
        ))}
        {(typing || aiTyping) && <p role="status" className="ml-2 text-xs text-zinc-400">{aiTyping ? "HeyAI" : typing} is typing…</p>}
        {aiError && <p role="status" className="self-start rounded-xl bg-amber-950/70 px-3 py-2 text-sm text-amber-200">{aiError}</p>}
      </div>
      <ChatInput onSend={send} chatId={chatId} socket={socket} />
      {preview?.type === "image" && <ImageModal imageUrl={preview.url} onClose={() => setPreview(null)} />}
      {preview?.type === "video" && <VideoModal videoUrl={preview.url} onClose={() => setPreview(null)} />}
    </>
  );
}
