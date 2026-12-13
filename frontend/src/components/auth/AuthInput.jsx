import { useId, useState } from "react";

export default function AuthInput({ label, type, hint, ...props }) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <input
          {...props}
          id={id}
          type={showPassword ? "text" : type}
          required
          aria-describedby={hint ? id + "-hint" : undefined}
          className={isPassword ? "auth-input auth-input-password" : "auth-input"}
        />
        {isPassword && (
          <button type="button" className="auth-password-toggle" aria-label={(showPassword ? "Hide " : "Show ") + label.toLowerCase()} onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && <p id={id + "-hint"} className="auth-hint">{hint}</p>}
    </div>
  );
}
