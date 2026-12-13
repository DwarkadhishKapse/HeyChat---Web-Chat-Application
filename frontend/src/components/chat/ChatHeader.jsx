import accountId from "../../context/accountId";
import { useAuth } from "../../context/useAuth";
import ContactAvatar from "../sidebar/ContactAvatar";
import { conversationContact } from "../sidebar/contactIdentity";

export default function ChatHeader({ chat, onlineUsers, onBack }) {
  const { user } = useAuth();
  const contact = conversationContact(chat, accountId(user));
  const isOnline = onlineUsers.includes(accountId(contact));

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-[#15191d] px-4">
      <button type="button" onClick={onBack} aria-label="Back to conversations" className="rounded-lg p-2 text-xl text-zinc-300 hover:bg-white/10 md:hidden">←</button>
      {contact && <ContactAvatar contact={contact} />}
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold">{contact?.name ?? "Unavailable contact"}</h1>
        {contact && (
          <p className={"text-xs " + (isOnline ? "text-emerald-400" : "text-zinc-400")}>
            {contact.isAI ? "AI assistant" : isOnline ? "Online" : "Offline"}
          </p>
        )}
      </div>
    </header>
  );
}
