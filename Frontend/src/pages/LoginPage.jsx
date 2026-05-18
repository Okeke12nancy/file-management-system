import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import { getErrorMessage } from "../utils/format";

export function LoginPage() {
  const navigate = useNavigate();
  const { loginSession } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (data) => {
      loginSession(data);
      navigate("/app");
    }
  });

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  function submitForm(event) {
    event.preventDefault();
    loginMutation.mutate(form);
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">File Manager</p>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to manage your files and share links.</p>
        </div>

        <form className="form" onSubmit={submitForm}>
          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          {loginMutation.isError && (
            <p className="error-text">{getErrorMessage(loginMutation.error)}</p>
          )}

          <button className="primary-button" type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="muted">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
