import { useEffect, useState } from "react";
import { getUsers } from "../../api/user.api";
import socket from "../../socket";
import { directoryPeople } from "./contactIdentity";

export default function usePeople(viewerId) {
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let request;
    let refreshAgain = false;
    async function refresh() {
      if (request) {
        refreshAgain = true;
        return;
      }
      request = new AbortController();
      try {
        const data = await getUsers(request.signal);
        if (!active) return;
        setPeople(directoryPeople(data, viewerId));
        setError("");
      } catch {
        if (active) setError("Couldn’t load people.");
      } finally {
        request = undefined;
        if (active && refreshAgain) {
          refreshAgain = false;
          refresh();
        }
      }
    }

    socket.on("people-changed", refresh);
    socket.on("connect", refresh);
    window.addEventListener("focus", refresh);
    refresh();

    return () => {
      active = false;
      request?.abort();
      socket.off("people-changed", refresh);
      socket.off("connect", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [viewerId, attempt]);

  return {
    people,
    error,
    retry: () => {
      setError("");
      setAttempt((value) => value + 1);
    },
  };
}
