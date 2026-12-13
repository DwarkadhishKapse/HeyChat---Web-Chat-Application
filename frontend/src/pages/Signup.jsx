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
    <AuthLayout title="Create an account">
      <form onSubmit={submit} className="space-y-4">
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <AuthInput label="Name" name="name" type="text" autoComplete="name" maxLength={80} />
        <AuthInput label="Email" name="email" type="email" autoComplete="email" />
        <AuthInput label="Password" name="password" type="password" autoComplete="new-password" minLength={6} />
        <AuthInput label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" minLength={6} />
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-400 py-2.5 font-semibold text-emerald-950 hover:bg-emerald-300 disabled:opacity-60">
          {loading ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-sm text-zinc-400">Already have an account? <Link to="/login" className="text-emerald-300 hover:underline">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}
