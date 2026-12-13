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
    <AuthLayout title="Welcome back" description="Sign in to pick up your conversations.">
      <form onSubmit={submit} className="auth-form">
        {error && <p role="alert" className="auth-error">{error}</p>}
        <AuthInput label="Email" name="email" type="email" autoComplete="username" placeholder="you@example.com" />
        <AuthInput label="Password" name="password" type="password" autoComplete="current-password" />
        <button type="submit" disabled={loading} className="auth-submit">
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="auth-switch">New to HeyChat? <Link to="/signup">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}
