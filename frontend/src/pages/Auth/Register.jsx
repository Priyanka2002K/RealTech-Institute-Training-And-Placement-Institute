
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  UserRound,
  KeyRound,
  ArrowRight,
  Mail,
} from "lucide-react";

import logo from "../../assets/logo.png";
import "./Register.css";

export default function Register() {
  return (
    <main className="register-page">
      <section
        className="register-card"
        aria-labelledby="register-title"
      >
        {/* Institute Logo */}
        <div className="register-logo">
          <img
            src={logo}
            alt="RealTech Institute Logo"
          />
        </div>

        {/* Welcome Icon */}
        <div className="register-icon">
          <ShieldCheck size={30} strokeWidth={2} />
        </div>

        {/* Heading */}
        <h1 id="register-title">
          Welcome to RealTech!
        </h1>

        <p className="register-subtitle">
          Your learning journey starts here.
        </p>

        {/* Account Information */}
        <div className="register-message">
          <h2>How to access your account?</h2>

          <p>
            Student accounts are created and managed by
            the RealTech Institute administrator.
            You do not need to register yourself.
          </p>
        </div>

        {/* Account Access Steps */}
        <div className="register-steps">
          <div className="register-step">
            <div className="register-step-icon">
              <UserRound size={21} />
            </div>

            <div className="register-step-content">
              <h3>01. Receive your User ID</h3>

              <p>
                Your administrator will provide your
                username and registered email address.
              </p>
            </div>
          </div>

          <div className="register-step">
            <div className="register-step-icon">
              <KeyRound size={21} />
            </div>

            <div className="register-step-content">
              <h3>02. Get your temporary password</h3>

              <p>
                You will receive a temporary password
                from your institute administrator.
              </p>
            </div>
          </div>

          <div className="register-step">
            <div className="register-step-icon">
              <ShieldCheck size={21} />
            </div>

            <div className="register-step-content">
              <h3>03. Login and change your password</h3>

              <p>
                Sign in using your username or email.
                On your first login, you will be asked
                to create a new password.
              </p>
            </div>
          </div>
        </div>

        {/* Login Navigation */}
        <Link
          to="/login"
          className="register-login-button"
        >
          <span>Go to Login</span>
          <ArrowRight size={20} />
        </Link>

        {/* Help Section */}
        <div className="register-help">
          <Mail size={16} />

          <span>
            Need help? Contact your institute administrator.
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="register-footer">
        © {new Date().getFullYear()} RealTech Institute.
        All rights reserved.
      </footer>
    </main>
  );
}
