
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import "./Login.css";

import logo from "../../assets/logo.png";
import heroImg from "../../assets/lgoin-hero-backgroundd.png";

import {
  getSession,
  homeFor,
  login,
} from "../../services/authService";

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z" />
    <path d="M3.5 21a8.5 8.5 0 0 1 17 0H3.5Z" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="m4 4 16 16" />}
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");

  const session = getSession();

  if (session) {
    return (
      <Navigate
        to={
          session.role === "student" && session.mustChangePassword
            ? "/student/change-password"
            : homeFor(session.role)
        }
        replace
      />
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const identifier = form.email.trim();
    const password = form.password;

    if (!identifier || !password) {
      setError("Please enter your User ID or email and password.");
      return;
    }

    try {
      const user = login(identifier, password);

      if (!user?.role) {
        setError("Unable to log in. Please try again.");
        return;
      }

      if (user.role === "student" && user.mustChangePassword) {
        navigate("/student/change-password", { replace: true });
      } else {
        navigate(homeFor(user.role), { replace: true });
      }
    } catch (err) {
      setError(err.message || "Invalid login credentials.");
    }
  };

  return (
    <main
      className="login-page"
      style={{
        "--login-background": `url("${heroImg}")`,
      }}
    >
      <div className="login-background-overlay" />

      <section className="login-workspace">
        <div className="login-card">

          <div className="login-logo-wrapper">
            <img
              src={logo}
              alt="REAL-TECH Institute"
              className="login-logo"
            />
          </div>

          <div className="login-head">
            <h1>Welcome Back!</h1>
            <p>Sign in to continue your learning journey.</p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <label className="login-field">
              <span className="login-icon">
                <UserIcon />
              </span>

              <input
                type="text"
                name="email"
                placeholder="Username or Email Address"
                value={form.email}
                onChange={handleChange}
                autoComplete="username"
                aria-label="Username or Email Address"
              />
            </label>

            <label className="login-field">
              <span className="login-icon">
                <LockIcon />
              </span>

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                aria-label="Password"
              />

              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon off={showPassword} />
              </button>
            </label>

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />

                <span className="remember-checkmark" />
                <span>Remember Me</span>
              </label>

              <Link to="/forgot-password" className="login-forgot">
                Forgot Password?
              </Link>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="login-btn">
              <span>Login to Your Account</span>
              <ArrowIcon />
            </button>
          </form>

          <div className="login-footer">
            <span className="footer-line" />
            <p>Need help? Contact your institute administrator.</p>
            <span className="footer-line" />
          </div>

        </div>
      </section>
    </main>
  );
}
