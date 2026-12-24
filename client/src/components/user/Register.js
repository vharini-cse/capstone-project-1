import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../AuthLayout";
import { ArrowRightIcon, LockIcon, MailIcon, UserIcon } from "../Icons";

function Register({ onRegister }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (formData.password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      setIsError(true);
      return;
    }

    setIsSubmitting(true);
    try {
      await onRegister(formData);
      navigate("/report", { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not register. Please try again."
      );
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Start making a difference today"
      title="Create an account"
      intro="Join your community in reporting garbage issues and tracking every step toward a cleaner neighborhood."
      message={message}
      onError={isError}
      footer={
        <>
          Already have an account? <Link to="/login">Sign in instead</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span className="auth-field-label">Full name</span>
          <span className="auth-input-wrap">
            <UserIcon className="auth-input-icon" size={18} />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              maxLength={80}
              required
            />
          </span>
        </label>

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
              placeholder="At least 8 characters"
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              required
            />
          </span>
          <span className="auth-field-hint">Use at least 8 characters.</span>
        </label>

        <button type="submit" className="auth-submit" disabled={isSubmitting}>
          <span>{isSubmitting ? "Creating account..." : "Register"}</span>
          {!isSubmitting && <ArrowRightIcon size={18} />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;
