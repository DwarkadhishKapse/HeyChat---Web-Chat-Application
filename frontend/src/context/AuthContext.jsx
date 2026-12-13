import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import api from "../api/axios";
import { sessionAccount } from "./accountId";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const controller = new AbortController();
    const isCurrent = () => !controller.signal.aborted && localStorage.getItem("token") === token;
    api.get("/auth/me", { signal: controller.signal })
      .then(({ data }) => {
        if (isCurrent()) setUser(sessionAccount(data.user));
      })
      .catch((failure) => {
        if (!isCurrent()) return;
        if (failure.response?.status !== 401) setError("Couldn’t restore your session.");
      })
      .finally(() => {
        if (isCurrent()) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const clearUser = () => {
      setUser(null);
      setError("");
      setLoading(false);
    };
    const syncSession = (event) => {
      if (event.storageArea !== localStorage || (event.key !== "token" && event.key !== null)) return;
      clearUser();
      if (localStorage.getItem("token")) {
        setLoading(true);
        setAttempt((previous) => previous + 1);
      }
    };
    window.addEventListener("heychat:session-expired", clearUser);
    window.addEventListener("storage", syncSession);
    return () => {
      window.removeEventListener("heychat:session-expired", clearUser);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  function signIn({ token, user }) {
    const profile = sessionAccount(user);
    if (typeof token !== "string" || !token) throw new Error("The server did not return a session token.");
    localStorage.setItem("token", token);
    setUser(profile);
  }

  function signOut() {
    localStorage.removeItem("token");
    setUser(null);
  }

  function retrySession() {
    setError("");
    setLoading(true);
    setAttempt((previous) => previous + 1);
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, signIn, signOut, retrySession }}>
      {children}
    </AuthContext.Provider>
  );
}
