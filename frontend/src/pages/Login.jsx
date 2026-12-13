import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { loginUser } from "../api/auth.api";
import { useAuth } from "../context/useAuth";

export default function Login() {
  const { signIn } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    try {
      signIn(await loginUser({ email: form.get("email"), password: form.get("password") }));
    } catch (failure) {
      setError(failure.response?.data?.message || "Couldn’t sign in. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Sign in">
      <form onSubmit={submit} className="space-y-4">
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <AuthInput label="Email" name="email" type="email" autoComplete="username" />
        <AuthInput label="Password" name="password" type="password" autoComplete="current-password" />
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-400 py-2.5 font-semibold text-emerald-950 hover:bg-emerald-300 disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-zinc-400">New to HeyChat? <Link to="/signup" className="text-emerald-300 hover:underline">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}
