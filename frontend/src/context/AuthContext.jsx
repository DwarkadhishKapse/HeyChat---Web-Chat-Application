import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import api from "../api/axios";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    const controller = new AbortController();
    api.get("/auth/me", { signal: controller.signal })
      .then(({ data }) => setUser(data.user))
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.response?.status !== 401) setError("Couldn’t restore your session.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const clearUser = () => setUser(null);
    window.addEventListener("heychat:session-expired", clearUser);
    return () => window.removeEventListener("heychat:session-expired", clearUser);
  }, []);

  function signIn({ token, user }) {
    localStorage.setItem("token", token);
    setUser(user);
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
