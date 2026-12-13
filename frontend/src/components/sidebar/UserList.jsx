import accountId from "../../context/accountId";
import ContactAvatar from "./ContactAvatar";
import contactPresence from "./contactPresence";

export default function UserList({ people, error, onRetry, onSelectUser, startingId, onlineUsers, query = "", emptyLabel = "No other people have joined yet." }) {
  const search = query.trim().toLowerCase();
  const results = people?.filter((person) => person.name?.toLowerCase().includes(search));

  return (
    <div className="space-y-1">
      {!people && !error && <p role="status" className="p-3 text-sm text-zinc-400">Loading people…</p>}
      {error && <p role="alert" className="p-3 text-sm text-rose-300">{error} <button type="button" onClick={onRetry} className="underline">Retry</button></p>}
      {results?.length === 0 && (
        <p className="p-3 text-sm text-zinc-400">{search ? "No people match your search." : emptyLabel}</p>
      )}
      {results?.map((person) => {
        const id = accountId(person);
        const presence = contactPresence(person, onlineUsers);
        return (
          <button key={id} type="button" disabled={Boolean(startingId)} aria-busy={startingId === id} onClick={() => onSelectUser(person)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-white/5 disabled:opacity-60">
            <ContactAvatar contact={person} presence={presence} />
            <span className="min-w-0 flex-1 truncate font-medium">{person.name}</span>
            <span className={"text-xs " + (presence === "Online" && startingId !== id ? "text-emerald-400" : "text-zinc-400")}>
              {startingId === id ? "Opening…" : presence}
            </span>
          </button>
        );
      })}
    </div>
  );
}
