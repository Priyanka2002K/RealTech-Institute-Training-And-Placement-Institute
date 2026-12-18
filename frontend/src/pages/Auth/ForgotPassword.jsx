
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

import logo from "../../assets/logo.png";
import heroImg from "../../assets/login-hero-background.jpg";

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanEmail = email.trim();

    setError("");
    setSuccess("");

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // TODO: Connect the password-reset API when backend is ready.
    setSuccess(
      "If your email is registered, you will receive a reset link."
    );
  };

  return (
    <main className="forgot-page">
      <section className="forgot-container">

        {/* LEFT: FORGOT PASSWORD FORM */}
        <div className="forgot-left">
          <div className="forgot-logo-wrapper">
            <Link to="/login">
              <img
                src={logo}
                alt="RealTech Institute"
                className="forgot-logo"
              />
            </Link>
          </div>

          <div className="forgot-content">
            <div className="forgot-heading">
              <span className="forgot-subtitle">
                ACCOUNT RECOVERY
              </span>

              <h1>Forgot Password?</h1>

              <p>
                Don't worry! Enter your registered email address
                and we'll help you reset your password.
              </p>
            </div>

            <form
              className="forgot-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <label className="forgot-field">
                <span className="forgot-icon">
                  <MailIcon />
                </span>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  autoComplete="email"
                  aria-label="Email Address"
                />
              </label>

              {error && (
                <p className="forgot-error" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <p className="forgot-success" role="status">
                  {success}
                </p>
              )}

              <button type="submit" className="forgot-btn">
                Send Reset Link
              </button>
            </form>

            <Link to="/login" className="forgot-back">
              <ArrowLeftIcon />
              <span>Back to Login</span>
            </Link>

            <div className="forgot-help">
              <span className="forgot-help-line"></span>

              <p>
                Need help? Contact your institute administrator.
              </p>

              <span className="forgot-help-line"></span>
            </div>
          </div>
        </div>

        {/* RIGHT: HERO IMAGE */}
        <div className="forgot-right">
          <img
            src={heroImg}
            alt="Where Technology Meets Opportunity"
            className="forgot-hero-image"
          />

          <div className="forgot-image-overlay"></div>
        </div>

      </section>
    </main>
  );
}
