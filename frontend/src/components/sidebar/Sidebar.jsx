import { useState } from "react";
import { createChat } from "../../api/chat.api";
import { useAuth } from "../../context/useAuth";
import UserList from "./UserList";
import heyAIAvatar from "../../assets/heyai.png";

export default function Sidebar({ chats, loading, error, status, selectedId, onSelectChat, onRetry }) {
  const { user, signOut } = useAuth();
  const userId = user._id ?? user.id;
  const [showUsers, setShowUsers] = useState(false);
  const [query, setQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const search = query.trim().toLowerCase();

  const results = chats.map((chat) => ({
    chat,
    contact: chat.participants.find((person) => person?._id !== userId),
    unread: chat.unreadCount?.[userId] ?? 0,
  })).filter(({ chat, contact, unread }) =>
    (!unreadOnly || unread > 0) &&
    (!search || contact?.name?.toLowerCase().includes(search) || chat.lastMessage?.toLowerCase().includes(search)),
  );

  async function startChat(contact) {
    setStarting(true);
    setStartError("");
    try {
      onSelectChat(await createChat(contact._id));
      setShowUsers(false);
      setQuery("");
      setUnreadOnly(false);
    } catch (failure) {
      setStartError(failure.response?.data?.message || "Couldn’t start this chat. Try again.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <>
      <div className="space-y-4 border-b border-white/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xl font-bold tracking-tight">HeyChat<span className="text-emerald-400">.</span></p>
            <p role="status" className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span aria-hidden="true" className={"size-1.5 rounded-full " + (status === "Connected" ? "bg-emerald-400" : "bg-amber-400")} />
              {status}
            </p>
          </div>
          <button type="button" aria-expanded={showUsers} onClick={() => { setShowUsers(!showUsers); setStartError(""); }} className="rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-300">
            {showUsers ? "Back to chats" : "+ New chat"}
          </button>
        </div>
        {!showUsers && (
          <>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" className="w-full rounded-lg border border-white/10 bg-[#101316] px-3 py-2 text-sm placeholder:text-zinc-500" />
            <div className="flex gap-2">
              {[false, true].map((filter) => (
                <button key={String(filter)} type="button" aria-pressed={unreadOnly === filter} onClick={() => setUnreadOnly(filter)} className={"rounded-full px-3 py-1 text-xs font-medium " + (unreadOnly === filter ? "bg-emerald-950 text-emerald-200" : "bg-white/5 text-zinc-300 hover:bg-white/10")}>
                  {filter ? "Unread" : "All chats"}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {showUsers ? (
          <>
            {startError && <p role="alert" className="p-2 text-sm text-rose-300">{startError}</p>}
            <UserList onSelectUser={startChat} disabled={starting} />
          </>
        ) : (
          <>
            {loading && <p role="status" className="p-3 text-sm text-zinc-400">Loading conversations…</p>}
            {error && <div role="alert" className="p-3 text-sm text-rose-300">{error} <button type="button" onClick={onRetry} className="underline">Retry</button></div>}
            {!loading && !error && !results.length && <p className="p-3 text-sm text-zinc-400">{search ? "No matching conversations." : unreadOnly ? "You’re all caught up." : "Start a new chat to see it here."}</p>}
            {results.map(({ chat, contact, unread }) => (
              <button key={chat._id} type="button" aria-current={selectedId === chat._id ? "true" : undefined} onClick={() => onSelectChat(chat)} className={"mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left " + (selectedId === chat._id ? "bg-emerald-950/70" : "hover:bg-white/5")}>
                {contact?.isAI ? <img src={heyAIAvatar} alt="" className="size-10 shrink-0 rounded-full" /> :
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 font-semibold text-emerald-200">{contact?.name?.[0]?.toUpperCase() ?? "?"}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{contact?.name ?? "Unavailable contact"}</span>
                  <span className="mt-0.5 block truncate text-xs text-zinc-400">{chat.lastMessage || "Start a conversation"}</span>
                </span>
                {unread > 0 && <span aria-label={unread + " unread messages"} className="shrink-0 rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-semibold text-emerald-950">{unread > 99 ? "99+" : unread}</span>}
              </button>
            ))}
          </>
        )}
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-white/10 p-4">
        <span className="truncate text-sm text-zinc-300" title={user.name}>{user.name}</span>
        <button type="button" onClick={signOut} className="shrink-0 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:bg-white/5 hover:text-white">Sign out</button>
      </footer>
    </>
  );
}
