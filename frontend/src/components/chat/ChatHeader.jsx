import { useAuth } from "../../context/useAuth";
import heyAIAvatar from "../../assets/heyai.png";

export default function ChatHeader({ chat, onlineUsers, onBack }) {
  const { user } = useAuth();
  const contact = chat.participants.find((person) => person?._id !== (user._id ?? user.id));
  const initials = contact?.name?.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  const isOnline = onlineUsers.includes(contact?._id);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-[#15191d] px-4">
      <button type="button" onClick={onBack} aria-label="Back to conversations" className="rounded-lg p-2 text-xl text-zinc-300 hover:bg-white/10 md:hidden">←</button>
      {contact?.isAI ? (
        <img src={heyAIAvatar} alt="" className="size-10 rounded-full object-cover" />
      ) : (
        <div aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-950 font-semibold text-emerald-200">{initials || "?"}</div>
      )}
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold">{contact?.name ?? "Unavailable contact"}</h1>
        <p className={"text-xs " + (isOnline ? "text-emerald-400" : "text-zinc-400")}>
          {contact?.isAI ? "AI assistant" : isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </header>
  );
}
