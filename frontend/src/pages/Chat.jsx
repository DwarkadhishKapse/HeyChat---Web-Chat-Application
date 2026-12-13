import { useCallback, useEffect, useRef, useState } from "react";
import ChatLayout from "../components/layout/ChatLayout";
import Sidebar from "../components/sidebar/Sidebar";
import ChatHeader from "../components/chat/ChatHeader";
import MessageList from "../components/chat/MessageList";
import { getMyChats } from "../api/chat.api";
import { markAsDelivered } from "../api/message.api";
import socket from "../socket";
import { useAuth } from "../context/useAuth";
import accountId from "../context/accountId";
import { isOwnMessage } from "../components/chat/messageIdentity";

function putChat(chats, chat) {
  const existing = chats.find((item) => item._id === chat._id);
  const newerPreview = existing?.lastMessageAt && existing.lastMessageAt > (chat.lastMessageAt ?? "");
  const updated = newerPreview
    ? { ...chat, lastMessage: existing.lastMessage, lastMessageAt: existing.lastMessageAt }
    : chat;
  return [updated, ...chats.filter((item) => item._id !== chat._id)].sort((a, b) =>
    (b.lastMessageAt ?? b.createdAt ?? "").localeCompare(a.lastMessageAt ?? a.createdAt ?? ""),
  );
}

export default function Chat() {
  const { user } = useAuth();
  const userId = accountId(user);
  const [selectedId, setSelectedId] = useState(null);
  const [chats, setChats] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(null);
  const [status, setStatus] = useState("Connecting");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const pendingUpdates = useRef(null);
  const selectedChat = chats.find((chat) => chat._id === selectedId);

  const applyUpdate = useCallback((update) => {
    pendingUpdates.current?.push(update);
    setChats(update);
  }, []);

  useEffect(() => {
    let request;
    async function refreshChats() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      const updates = [];
      pendingUpdates.current = updates;
      try {
        const data = await getMyChats(controller.signal);
        if (controller.signal.aborted) return;
        setChats(updates.reduce((list, update) => update(list), data));
        setError("");
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.response?.data?.message || "Couldn’t load conversations.");
      } finally {
        if (!controller.signal.aborted) {
          pendingUpdates.current = null;
          setLoading(false);
        }
      }
    }

    const handleConnect = () => {
      setStatus("Connected");
      refreshChats();
    };
    const handleDisconnect = () => {
      setStatus(socket.active ? "Reconnecting" : "Disconnected");
      setOnlineUsers(null);
    };
    const handlePresence = (ids) => {
      if (Array.isArray(ids) && ids.includes(userId)) setOnlineUsers(new Set(ids));
    };
    const handleChatUpdate = (chat) => applyUpdate((previous) => putChat(previous, chat));
    const handleUnread = ({ chatId, unreadCount }) => applyUpdate((previous) =>
      previous.map((chat) => chat._id === chatId
        ? { ...chat, unreadCount: { [userId]: unreadCount } }
        : chat),
    );
    const handleMessage = (message) => {
      if (!isOwnMessage(message, userId) && !message.delivered) {
        markAsDelivered(message._id).catch(() => {});
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("online-users", handlePresence);
    socket.on("chat-updated", handleChatUpdate);
    socket.on("unread-count-updated", handleUnread);
    socket.on("new-message", handleMessage);
    refreshChats();
    socket.connect();

    return () => {
      request?.abort();
      pendingUpdates.current = null;
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.off("online-users", handlePresence);
      socket.off("chat-updated", handleChatUpdate);
      socket.off("unread-count-updated", handleUnread);
      socket.off("new-message", handleMessage);
      socket.disconnect();
    };
  }, [userId, attempt, applyUpdate]);

  function openChat(chat) {
    applyUpdate((previous) => previous.some((item) => item._id === chat._id) ? previous : putChat(previous, chat));
    setSelectedId(chat._id);
  }

  return (
    <ChatLayout
      hasSelection={Boolean(selectedChat)}
      sidebar={
        <Sidebar
          chats={chats}
          loading={loading}
          error={error}
          status={status}
          onlineUsers={onlineUsers}
          selectedId={selectedId}
          onSelectChat={openChat}
          onRetry={() => setAttempt((value) => value + 1)}
        />
      }
      chat={selectedChat ? (
        <>
          <ChatHeader chat={selectedChat} onlineUsers={onlineUsers} onBack={() => setSelectedId(null)} />
          <MessageList key={selectedId} chatId={selectedId} />
        </>
      ) : (
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Your messages</h1>
            <p className="mt-2 text-sm text-zinc-400">Choose a conversation or start a new chat.</p>
          </div>
        </div>
      )}
    />
  );
}
