import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  Camera,
  CircleCheck,
  ClipboardCheck,
  Eye,
  EyeOff,
  Layers,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";

import { logout, updateSession } from "../../../services/authService";
import {
  fileToAvatar,
  removePhoto,
  savePhoto,
  usePhoto,
} from "../../../services/profileService";

import "./MyProfile.css";

/* ---------------------------------------------------------
   DATA
   The profile and preferences are saved in localStorage so a
   refresh keeps them. Replace loadObj / saveObj with API calls
   when the backend is ready.
--------------------------------------------------------- */

const PROFILE_KEY = "realtech_admin_profile";
const PREFS_KEY = "realtech_admin_prefs";

const initialProfile = {
  name: "Admin",
  email: "admin@realtechinstitute.com",
  phone: "9876543210",
  designation: "Administrator",
  institute: "Real Tech Training and Placement Institute",
  address: "Pimpri, Maharashtra, India",
  joined: "2024-06-01",
};

const initialPrefs = {
  emailAlerts: true,
  feeAlerts: true,
  attendanceAlerts: false,
  weeklyReport: true,
};

const PREF_LIST = [
  { key: "emailAlerts", title: "Email notifications", text: "Get an email for new registrations and announcements." },
  { key: "feeAlerts", title: "Fee alerts", text: "Be told when a payment is received or becomes overdue." },
  { key: "attendanceAlerts", title: "Attendance alerts", text: "Be told when a batch has not been marked for the day." },
  { key: "weeklyReport", title: "Weekly summary report", text: "Receive a summary of students, fees and attendance every Monday." },
];

/* Demo list until the backend can return real login sessions */
const sessions = [
  { id: 1, device: "Chrome on Windows", place: "Pimpri, India", when: "Active now", current: true },
  { id: 2, device: "Safari on iPhone", place: "Pune, India", when: "Yesterday, 06:40 PM", current: false },
];

const QUICK_LINKS = [
  { label: "Students", path: "/admin/students", Icon: Users },
  { label: "Courses", path: "/admin/courses", Icon: BookOpen },
  { label: "Batches", path: "/admin/batches", Icon: Layers },
  { label: "Attendance", path: "/admin/attendance", Icon: ClipboardCheck },
  { label: "Notifications", path: "/admin/notifications", Icon: Bell },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TABS = ["Profile", "Security", "Preferences"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const loadObj = (key, fallback) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      return { ...fallback, ...saved };
    }
  } catch {
    /* use the defaults */
  }
  return fallback;
};

/* returns true when saved, false when the browser refused */
const saveObj = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const formatDate = (iso) =>
<<<<<<< HEAD
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
=======
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "Not added";
>>>>>>> 16aa40b231f2202902d3f866aa50e612082cb218

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

/* The picture shown when no photo has been uploaded */
function DefaultAvatar() {
  return (
    <svg
      className="prf-default-avatar"
      viewBox="0 0 120 120"
      role="img"
      aria-label="Default profile picture"
    >
      <rect width="120" height="120" fill="#f3e3d3" />
      <circle cx="60" cy="46" r="20" fill="#d9b99b" />
      <path d="M20 120c0-26 18-42 40-42s40 16 40 42Z" fill="#d9b99b" />
    </svg>
  );
}

function PasswordField({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label className="prf-field">
      {label}
      <span className="prf-password">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  );
}

function ProfileTab({ profile, onSave }) {
  const [form, setForm] = useState(profile);
  const [error, setError] = useState("");
  const changed = JSON.stringify(form) !== JSON.stringify(profile);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter your name.");
    if (!EMAIL_PATTERN.test(form.email.trim())) return setError("Enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length !== 10) return setError("Enter a 10-digit phone number.");
    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.replace(/\D/g, ""),
      designation: form.designation.trim(),
      institute: form.institute.trim(),
      address: form.address.trim(),
    });
  };

  return (
    <form className="prf-form" onSubmit={submit} noValidate>
      <div className="prf-form-row">
        <label className="prf-field">
          Full name
          <input name="name" value={form.name} onChange={change} />
        </label>
        <label className="prf-field">
          Designation
          <input name="designation" value={form.designation} onChange={change} />
        </label>
      </div>
      <div className="prf-form-row">
        <label className="prf-field">
          Email
          <input name="email" type="email" value={form.email} onChange={change} />
        </label>
        <label className="prf-field">
          Phone
          <input name="phone" type="tel" value={form.phone} onChange={change} />
        </label>
      </div>
      <label className="prf-field">
        Institute
        <input name="institute" value={form.institute} onChange={change} />
      </label>
      <label className="prf-field">
        Address
        <textarea name="address" value={form.address} onChange={change} />
      </label>

      {error && <p className="prf-form-error" role="alert">{error}</p>}

      <div className="prf-form-actions">
        <button type="button" className="prf-btn prf-btn-outline" disabled={!changed} onClick={() => { setForm(profile); setError(""); }}>
          Discard changes
        </button>
        <button type="submit" className="prf-btn" disabled={!changed}>
          Save changes
        </button>
      </div>
    </form>
  );
}

function SecurityTab({ onDone, onLogout }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");

  const set = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.current) return setError("Enter your current password.");
    if (form.next.length < 8) return setError("The new password must be at least 8 characters.");
    if (form.next === form.current) return setError("The new password must be different from the current one.");
    if (form.next !== form.confirm) return setError("Passwords don’t match.");
    // TODO: replace with your API call (the server must check the current password)
    setForm({ current: "", next: "", confirm: "" });
    onDone();
  };

  return (
    <>
      <form className="prf-form" onSubmit={submit} noValidate>
        <h3 className="prf-block-title">Change password</h3>
        <PasswordField label="Current password" value={form.current} onChange={set("current")} autoComplete="current-password" />
        <div className="prf-form-row">
          <PasswordField label="New password" value={form.next} onChange={set("next")} autoComplete="new-password" />
          <PasswordField label="Confirm new password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
        </div>
        <p className={`prf-hint ${form.next.length >= 8 ? "ok" : ""}`}>At least 8 characters</p>

        {error && <p className="prf-form-error" role="alert">{error}</p>}

        <div className="prf-form-actions">
          <button type="submit" className="prf-btn">Update password</button>
        </div>
      </form>

      <h3 className="prf-block-title prf-block-gap">Where you are logged in</h3>
      <ul className="prf-sessions">
        {sessions.map((s) => (
          <li key={s.id}>
            <ShieldCheck size={20} aria-hidden="true" />
            <span>
              <strong>{s.device}</strong>
              <small>{s.place} &middot; {s.when}</small>
            </span>
            {s.current ? (
              <span className="prf-badge">This device</span>
            ) : (
              <button type="button" className="prf-btn prf-btn-outline prf-btn-small" onClick={onLogout}>
                Log out
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function PreferencesTab({ prefs, onToggle }) {
  return (
    <ul className="prf-prefs">
      {PREF_LIST.map((p) => (
        <li key={p.key}>
          <span>
            <strong>{p.title}</strong>
            <small>{p.text}</small>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={prefs[p.key]}
            aria-label={p.title}
            className={`prf-switch ${prefs[p.key] ? "on" : ""}`}
            onClick={() => onToggle(p.key)}
          />
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => loadObj(PROFILE_KEY, initialProfile));
  const [prefs, setPrefs] = useState(() => loadObj(PREFS_KEY, initialPrefs));
  const [tab, setTab] = useState(TABS[0]);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  /* saved photo (null = show the default picture); survives a refresh */
  const photo = usePhoto();

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice({ type: "error", text: "Choose an image file (PNG or JPG)." });
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setNotice({ type: "error", text: "The picture is larger than 5 MB." });
      return;
    }
    try {
      const dataUrl = await fileToAvatar(file);
<<<<<<< HEAD
      if (savePhoto(dataUrl)) {
        setNotice({ type: "success", text: "Profile picture updated." });
      } else {
        setNotice({ type: "error", text: "The picture could not be saved. Free up browser storage and try again." });
      }
=======
      setNotice(
        savePhoto(dataUrl)
          ? { type: "success", text: "Profile picture updated." }
          : {
            type: "error",
            text: "The picture could not be saved. Free up browser storage and try again.",
          }
      );
>>>>>>> 16aa40b231f2202902d3f866aa50e612082cb218
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const deletePhoto = () => {
    removePhoto();
    setNotice({ type: "success", text: "Profile picture removed." });
  };

  const saveProfile = (data) => {
    if (!saveObj(PROFILE_KEY, data)) {
      setNotice({ type: "error", text: "Your profile could not be saved. Free up browser storage and try again." });
      return;
    }
    setProfile(data);
    updateSession({ name: data.name }); // the navbar shows this name
    setNotice({ type: "success", text: "Your profile was saved." });
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    if (!saveObj(PREFS_KEY, next)) {
      setNotice({ type: "error", text: "The preference could not be saved." });
      return;
    }
    setPrefs(next);
    setNotice({ type: "success", text: "Preference saved." });
  };

  /* clear the session first, otherwise the login page sends you back in */
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="prf-page">
      <div className="prf-container">
        <header className="prf-head">
          <div className="prf-title-row">
            <span className="prf-title-icon" aria-hidden="true">
              <User size={30} strokeWidth={1.8} />
            </span>
            <div className="prf-title-text">
              <h1>My Profile</h1>
              <p>Manage your account details, password and notification settings.</p>
            </div>
          </div>

          <button type="button" className="prf-btn prf-btn-outline prf-btn-danger" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </header>

        {notice && (
          <div className={`prf-notice prf-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <div className="prf-layout">
          <aside className="prf-card prf-summary" aria-label="Account summary">
            <div className="prf-avatar-wrap">
              <div className={`prf-avatar ${photo ? "" : "is-default"}`}>
                {photo ? <img src={photo} alt="Your profile" /> : <DefaultAvatar />}
              </div>
              <button type="button" className="prf-camera" onClick={() => fileRef.current?.click()} aria-label="Change profile picture">
                <Camera size={16} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
            </div>

            <div className="prf-photo-actions">
              <button type="button" className="prf-btn prf-btn-outline prf-btn-small" onClick={() => fileRef.current?.click()}>
                <Upload size={14} />
                {photo ? "Change photo" : "Upload photo"}
              </button>
              {photo && (
                <button type="button" className="prf-btn prf-btn-outline prf-btn-danger prf-btn-small" onClick={deletePhoto}>
                  <Trash2 size={14} />
                  Remove photo
                </button>
              )}
            </div>
            {!photo && <p className="prf-photo-hint">PNG or JPG, up to 5 MB.</p>}

            <h2>{profile.name}</h2>
            <span className="prf-role">{profile.designation}</span>

            <ul className="prf-contact">
              <li><Mail size={16} aria-hidden="true" /> {profile.email}</li>
              <li><Phone size={16} aria-hidden="true" /> +91 {profile.phone}</li>
              <li><MapPin size={16} aria-hidden="true" /> {profile.address}</li>
              <li><CircleCheck size={16} aria-hidden="true" /> Joined {formatDate(profile.joined)}</li>
            </ul>

            <h3 className="prf-block-title">Go to</h3>
            <div className="prf-links">
              {QUICK_LINKS.map(({ label, path, Icon }) => (
                <button key={path} type="button" onClick={() => navigate(path)}>
                  <Icon size={16} aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
          </aside>

          {/* prf-settings (was prf-main, which made every label bold) */}
          <section className="prf-card prf-settings" aria-label="Account settings">
            <div className="prf-tabs" role="tablist" aria-label="Settings sections">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="prf-panel" role="tabpanel">
              {tab === "Profile" && <ProfileTab profile={profile} onSave={saveProfile} />}
              {tab === "Security" && (
                <SecurityTab
                  onDone={() => setNotice({ type: "success", text: "Your password was updated." })}
                  onLogout={() => setNotice({ type: "success", text: "That device was logged out." })}
                />
              )}
              {tab === "Preferences" && <PreferencesTab prefs={prefs} onToggle={togglePref} />}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Profile;