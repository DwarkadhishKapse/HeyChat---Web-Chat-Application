import { useEffect, useState } from "react";
import { getUsers } from "../../api/user.api";

export default function UserList({ onSelectUser, disabled }) {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const results = users?.filter((person) => person.name.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    const controller = new AbortController();
    getUsers(controller.signal).then(setUsers).catch(() => {
      if (!controller.signal.aborted) setError("Couldn’t load people.");
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="space-y-2 p-2">
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find people" aria-label="Find people" className="w-full rounded-lg border border-white/10 bg-[#101316] px-3 py-2 text-sm" />
      {!users && !error && <p role="status" className="p-2 text-sm text-zinc-400">Loading people…</p>}
      {error && <p role="alert" className="p-2 text-sm text-rose-300">{error} <button type="button" onClick={() => { setError(""); setAttempt((value) => value + 1); }} className="underline">Retry</button></p>}
      {results?.length === 0 && <p className="p-2 text-sm text-zinc-400">No people found.</p>}
      {results?.map((person) => (
        <button key={person._id} type="button" disabled={disabled} onClick={() => onSelectUser(person)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5 disabled:opacity-50">{person.name}</button>
      ))}
    </div>
  );
}
