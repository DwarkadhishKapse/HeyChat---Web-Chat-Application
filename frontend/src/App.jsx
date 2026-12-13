import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { useAuth } from "./context/useAuth";

const Chat = lazy(() => import("./pages/Chat"));

export default function App() {
  const { user, loading, error, retrySession } = useAuth();
  if (loading || error) {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="space-y-4 text-center">
          <p role="status">{error || "Opening HeyChat…"}</p>
          {error && <button type="button" onClick={retrySession} className="rounded-lg bg-emerald-700 px-4 py-2">Retry</button>}
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/chat" replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/chat" replace /> : <Signup />} />
      <Route path="/chat" element={
        <ProtectedRoute>
          <Suspense fallback={<p role="status" className="grid min-h-dvh place-items-center">Opening conversations…</p>}>
            {user && <Chat key={user._id} />}
          </Suspense>
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to={user ? "/chat" : "/login"} replace />} />
    </Routes>
  );
}
