import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import { getErrorMessage } from "../utils/format";

export function RegisterPage() {
  const navigate = useNavigate();
  const { loginSession } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  const registerMutation = useMutation({
    mutationFn: api.register,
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
    registerMutation.mutate(form);
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">File Manager</p>
          <h1>Create account</h1>
          <p className="muted">Start with a private workspace for your files.</p>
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

          {registerMutation.isError && (
            <p className="error-text">{getErrorMessage(registerMutation.error)}</p>
          )}

          <button className="primary-button" type="submit" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="muted">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
