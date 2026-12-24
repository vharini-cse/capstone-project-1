import React from "react";
import { BrandLogo, EcoCityIllustration } from "./Brand";
import {
  CheckCircleIcon,
  LeafIcon,
  RecycleIcon,
  SparkleIcon,
} from "./Icons";

const highlights = [
  "Report waste issues in seconds",
  "Track collection progress",
  "Build greener neighborhoods",
];

/**
 * Shared two-column shell for the login and registration screens.
 * Left: environmental artwork and value proposition.
 * Right: the authentication form.
 */
export default function AuthLayout({
  eyebrow,
  title,
  intro,
  children,
  message,
  onError = false,
  footer,
}) {
  return (
    <main className="auth-page">
      <section className="auth-showcase" aria-label="About Smart Waste Management">
        <div className="auth-showcase-top">
          <div className="auth-brand">
            <BrandLogo size={42} />
            <span>Smart Waste Management</span>
          </div>
          <span className="auth-eco-badge">
            <LeafIcon size={14} /> Green Community Initiative
          </span>
        </div>

        <div className="auth-showcase-copy">
          <p className="auth-eyebrow">
            <SparkleIcon size={15} /> {eyebrow}
          </p>
          <h1>Cleaner Communities, Healthier Lives</h1>
          <p className="auth-showcase-subtitle">
            A smarter way to care for our neighborhoods. Report garbage problems,
            follow every cleanup, and help build a cleaner, greener future together.
          </p>
        </div>

        <div className="auth-illustration-wrap">
          <EcoCityIllustration className="auth-illustration" />
        </div>

        <ul className="auth-highlights">
          {highlights.map((item) => (
            <li key={item}>
              <CheckCircleIcon size={17} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-logo" aria-hidden="true">
            <BrandLogo size={40} />
          </div>

          <span className="auth-card-kicker">
            <RecycleIcon size={15} /> Resident &amp; Admin Portal
          </span>
          <h2>{title}</h2>
          <p className="auth-intro">{intro}</p>

          {children}

          {message && (
            <p
              className={`auth-message${onError ? " auth-message-error" : ""}`}
              role="alert"
            >
              {message}
            </p>
          )}

          <div className="auth-footer">{footer}</div>
        </div>

        <p className="auth-panel-note">
          <LeafIcon size={15} /> A cleaner community begins with one report.
        </p>
      </section>
    </main>
  );
}
