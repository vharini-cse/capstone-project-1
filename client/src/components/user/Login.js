import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../AuthLayout";
import { ArrowRightIcon, LockIcon, MailIcon } from "../Icons";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const user = await onLogin(formData);
      navigate(user.role === "admin" ? "/admin" : "/report", { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not log in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome to a greener way forward"
      title="Welcome back"
      intro="Sign in to submit waste reports, follow cleanup progress, and manage your community impact."
      message={message}
      onError
      footer={
        <>
          Need an account? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span className="auth-field-label">Email</span>
          <span className="auth-input-wrap">
            <MailIcon className="auth-input-icon" size={18} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              maxLength={120}
              autoComplete="email"
              required
            />
          </span>
        </label>

        <label className="auth-field">
          <span className="auth-field-label">Password</span>
          <span className="auth-input-wrap">
            <LockIcon className="auth-input-icon" size={18} />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Your password"
              autoComplete="current-password"
              required
            />
          </span>
        </label>

        <button type="submit" className="auth-submit" disabled={isSubmitting}>
          <span>{isSubmitting ? "Logging in..." : "Log in"}</span>
          {!isSubmitting && <ArrowRightIcon size={18} />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
