import { useState } from "react";
import { createChat } from "../../api/chat.api";
import accountId from "../../context/accountId";
import { useAuth } from "../../context/useAuth";
import ContactAvatar from "./ContactAvatar";
import { conversationContact } from "./contactIdentity";
import UserList from "./UserList";
import usePeople from "./usePeople";
import contactPresence from "./contactPresence";

export default function Sidebar({ chats, loading, error, status, onlineUsers, selectedId, onSelectChat, onRetry }) {
  const { user, signOut } = useAuth();
  const userId = accountId(user);
  const directory = usePeople(userId);
  const [view, setView] = useState("Chats");
  const [query, setQuery] = useState("");
  const [peopleQuery, setPeopleQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [startingId, setStartingId] = useState("");
  const [startError, setStartError] = useState("");
  const search = query.trim().toLowerCase();
  const showingPeople = view === "People";

  const conversations = chats.flatMap((chat) => {
    const contact = conversationContact(chat, userId);
    return contact ? [{ chat, contact, unread: chat.unreadCount?.[userId] ?? 0 }] : [];
  });
  const results = conversations.filter(({ chat, contact, unread }) =>
    (!unreadOnly || unread > 0) &&
    (!search || contact.name?.toLowerCase().includes(search) || chat.lastMessage?.toLowerCase().includes(search)),
  );
  const contactIds = new Set(conversations.map(({ contact }) => accountId(contact)));
  const suggestions = directory.people?.filter((person) => !contactIds.has(accountId(person))).slice(0, 3);
  const showSuggestions = !showingPeople && !unreadOnly && !search && (suggestions?.length > 0 || !directory.people);

  async function startChat(contact) {
    const contactId = accountId(contact);
    if (!contactId || contactId === userId || startingId) return;

    setStartingId(contactId);
    setStartError("");
    try {
      onSelectChat(await createChat(contactId));
      setView("Chats");
      setQuery("");
      setUnreadOnly(false);
    } catch (failure) {
      setStartError(failure.response?.data?.message || "Couldn’t start this chat. Try again.");
    } finally {
      setStartingId("");
    }
  }

  const peopleProps = { error: directory.error, onRetry: directory.retry, onSelectUser: startChat, startingId, onlineUsers };
  const searchLabel = showingPeople ? "Find people" : "Search conversations";

  return (
    <>
      <div className="space-y-4 border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <img src="/heychat.svg" alt="" className="size-9 rounded-lg" />
          <div>
            <p className="text-lg font-bold leading-tight tracking-tight">HeyChat</p>
            <p role="status" className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span aria-hidden="true" className={"size-1.5 rounded-full " + (status === "Connected" ? "bg-emerald-400" : "bg-amber-400")} />
              {status}
            </p>
          </div>
        </div>

        <div role="group" className="grid grid-cols-2 gap-1 rounded-xl bg-[#101316] p-1" aria-label="Sidebar view">
          {["Chats", "People"].map((option) => (
            <button key={option} type="button" aria-pressed={view === option} onClick={() => { setView(option); setStartError(""); }} className={"rounded-lg px-3 py-2 text-sm font-medium " + (view === option ? "bg-[#27332e] text-emerald-200" : "text-zinc-400 hover:bg-white/5 hover:text-white")}>
              {option}
            </button>
          ))}
        </div>

        <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={showingPeople ? peopleQuery : query} onChange={(event) => (showingPeople ? setPeopleQuery : setQuery)(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#101316] px-3 py-2 text-base placeholder:text-zinc-500 sm:text-sm" />
        {!showingPeople && (
          <div role="group" className="flex gap-2" aria-label="Conversation filter">
            {[false, true].map((filter) => (
              <button key={String(filter)} type="button" aria-pressed={unreadOnly === filter} onClick={() => setUnreadOnly(filter)} className={"rounded-full px-3 py-1 text-xs font-medium " + (unreadOnly === filter ? "bg-emerald-950 text-emerald-200" : "bg-white/5 text-zinc-300 hover:bg-white/10")}>
                {filter ? "Unread" : "All chats"}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {startError && <p role="alert" className="p-3 text-sm text-rose-300">{startError}</p>}
        {showingPeople ? (
          <UserList {...peopleProps} people={directory.people} query={peopleQuery} />
        ) : (
          <>
            {loading && <p role="status" className="p-3 text-sm text-zinc-400">Loading conversations…</p>}
            {error && <div role="alert" className="p-3 text-sm text-rose-300">{error} <button type="button" onClick={onRetry} className="underline">Retry</button></div>}
            {!loading && !error && !results.length && <p className="p-3 text-sm text-zinc-400">{search ? "No matching conversations." : unreadOnly ? "You’re all caught up." : "Start a conversation with someone in People."}</p>}
            {results.map(({ chat, contact, unread }) => (
              <button key={chat._id} type="button" aria-current={selectedId === chat._id ? "true" : undefined} onClick={() => onSelectChat(chat)} className={"mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left " + (selectedId === chat._id ? "bg-emerald-950/70" : "hover:bg-white/5")}>
                <ContactAvatar contact={contact} presence={contactPresence(contact, onlineUsers)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{contact.name}</span>
                  <span className="mt-0.5 block truncate text-xs text-zinc-400">{chat.lastMessage || "No messages yet"}</span>
                </span>
                {unread > 0 && <span aria-label={unread + (unread === 1 ? " unread message" : " unread messages")} className="shrink-0 rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-semibold text-emerald-950">{unread > 99 ? "99+" : unread}</span>}
              </button>
            ))}
            {showSuggestions && (
              <section aria-labelledby="suggested-people" className="mt-3 border-t border-white/10 pt-3">
                <h2 id="suggested-people" className="px-3 pb-1 text-xs font-semibold text-zinc-400">Start a chat</h2>
                <UserList {...peopleProps} people={suggestions} />
              </section>
            )}
          </>
        )}
      </div>

      <footer className="flex items-center gap-2 border-t border-white/10 p-3">
        <ContactAvatar contact={user} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-200" title={user.name}>{user.name}</p>
          <p className="text-xs text-zinc-400">Your account</p>
        </div>
        <button type="button" onClick={signOut} className="shrink-0 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:bg-white/5 hover:text-white">Sign out</button>
      </footer>
    </>
  );
}
