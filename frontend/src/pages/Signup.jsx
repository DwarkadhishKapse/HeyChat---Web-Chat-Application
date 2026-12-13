import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../api/auth.api";
import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";

export default function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await signupUser({ name: form.get("name"), email: form.get("email"), password });
      navigate("/login", { replace: true });
    } catch (failure) {
      setError(failure.response?.data?.message || "Couldn’t create your account. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create an account" description="Join HeyChat and start your first conversation.">
      <form onSubmit={submit} className="auth-form">
        {error && <p role="alert" className="auth-error">{error}</p>}
        <AuthInput label="Name" name="name" type="text" autoComplete="name" maxLength={80} placeholder="Your name" />
        <AuthInput label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        <AuthInput label="Password" name="password" type="password" autoComplete="new-password" minLength={6} hint="Use at least 6 characters." />
        <AuthInput label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" minLength={6} />
        <button type="submit" disabled={loading} className="auth-submit">
          {loading ? "Creating account…" : "Create account"}
        </button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}
