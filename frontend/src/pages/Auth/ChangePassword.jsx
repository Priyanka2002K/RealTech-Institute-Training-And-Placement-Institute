
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changeStudentPassword, getSession } from "../../services/authService";
import "./ChangePassword.css";

export default function ChangePassword() {
  const navigate = useNavigate();
  const session = getSession();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Z]/.test(form.newPassword) ||
        !/[a-z]/.test(form.newPassword) ||
        !/[0-9]/.test(form.newPassword)) {
      setError("Include at least one uppercase letter, one lowercase letter and one number.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirmation password do not match.");
      return;
    }

    try {
      changeStudentPassword(form.currentPassword, form.newPassword);
      setSuccess("Password changed successfully.");

      setTimeout(() => {
        navigate("/student/dashboard", { replace: true });
      }, 700);
    } catch (err) {
      setError(err.message || "Unable to change password.");
    }
  };

  if (!session || session.role !== "student") {
    return null;
  }

  return (
    <main className="change-password-page">
      <section className="change-password-card">
        <div className="change-password-icon">🔐</div>

        <p className="change-password-eyebrow">ACCOUNT SECURITY</p>
        <h1>Change your password</h1>

        <p className="change-password-description">
          Welcome, {session.name}. Before continuing to your dashboard,
          please create a new password for your account.
        </p>

        <div className="change-password-notice">
          <strong>One-time security step</strong>
          <span>
            You are using your initial password. You must change it to
            continue.
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="currentPassword">Current password</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type={showPasswords ? "text" : "password"}
            value={form.currentPassword}
            onChange={handleChange}
            placeholder="Enter your initial password"
            required
          />

          <label htmlFor="newPassword">New password</label>
          <input
            id="newPassword"
            name="newPassword"
            type={showPasswords ? "text" : "password"}
            value={form.newPassword}
            onChange={handleChange}
            placeholder="Create a new password"
            required
          />

          <label htmlFor="confirmPassword">Confirm new password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showPasswords ? "text" : "password"}
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your new password"
            required
          />

          <label className="change-password-show">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />
            Show passwords
          </label>

          <div className="change-password-rules">
            Your password must contain:
            <ul>
              <li>At least 8 characters</li>
              <li>One uppercase and one lowercase letter</li>
              <li>At least one number</li>
            </ul>
          </div>

          {error && <p className="change-password-error">{error}</p>}
          {success && <p className="change-password-success">{success}</p>}

          <button type="submit" className="change-password-submit">
            Save new password
          </button>
        </form>
      </section>
    </main>
  );
}
