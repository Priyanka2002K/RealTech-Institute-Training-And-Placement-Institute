import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  ClipboardList,
  Eye,
  EyeOff,
  GraduationCap,
  IndianRupee,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";

import { fileToAvatar } from "../../../services/profileService";
import {
  initials,
  removePhoto,
  saveProfile,
  savePhoto,
  useStudentProfile,
} from "../../../services/studentProfileService";

import "./MyProfile.css";

/* ---------------------------------------------------------
   DATA
   The profile and photo come from services/studentProfileService.js.
   Replace the academic info and quick stats with your API response.
--------------------------------------------------------- */

const academic = {
  course: "Data Analysis Using AI",
  batch: "Batch 01",
  joined: "2026-07-24",
  status: "Active",
  classDays: "Mon, Wed, Fri",
};

const stats = [
  { Icon: ClipboardList, title: "Assignments", value: "3 pending", note: "Open assignments", path: "/student/assignments" },
  { Icon: IndianRupee, title: "Fees due", value: "₹30,000", note: "Pay online", path: "/student/fees" },
  { Icon: Bell, title: "Notifications", value: "3 unread", note: "See all updates", path: "/student/notifications" },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const todayIso = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not added";

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function EditModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState(profile);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter your name.");
    if (!EMAIL_PATTERN.test(form.email.trim())) return setError("Enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length !== 10) return setError("Enter a 10-digit phone number.");
    if (form.dob && form.dob > todayIso()) return setError("Date of birth cannot be in the future.");
    if (form.guardianPhone && form.guardianPhone.replace(/\D/g, "").length !== 10)
      return setError("Enter a 10-digit guardian phone number or leave it empty.");
    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.replace(/\D/g, ""),
      guardianPhone: form.guardianPhone.replace(/\D/g, ""),
      address: form.address.trim(),
      guardianName: form.guardianName.trim(),
    });
  };

  return (
    <div className="spr-modal-overlay" onClick={onClose}>
      <div
        className="spr-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="spr-modal-header">
          <h3>Edit profile</h3>
          <button type="button" className="spr-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="spr-form" onSubmit={submit} noValidate>
          <label>
            Full name
            <input name="name" value={form.name} onChange={change} maxLength={60} autoFocus />
          </label>
          <div className="spr-form-row">
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={change} />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" value={form.phone} onChange={change} />
            </label>
          </div>
          <div className="spr-form-row">
            <label>
              Date of birth
              <input name="dob" type="date" value={form.dob} max={todayIso()} onChange={change} />
            </label>
            <label>
              Gender
              <select name="gender" value={form.gender} onChange={change}>
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </label>
          </div>
          <label>
            Address
            <textarea name="address" value={form.address} onChange={change} />
          </label>
          <div className="spr-form-row">
            <label>
              Guardian name
              <input name="guardianName" value={form.guardianName} onChange={change} />
            </label>
            <label>
              Guardian phone
              <input name="guardianPhone" type="tel" value={form.guardianPhone} onChange={change} />
            </label>
          </div>

          {error && <p className="spr-form-error" role="alert">{error}</p>}

          <div className="spr-form-actions">
            <button type="button" className="spr-btn spr-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="spr-btn">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PasswordInput({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label className="spr-field">
      {label}
      <span className="spr-password">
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

function PasswordCard({ onDone }) {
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
    // TODO: replace with your API call
    setForm({ current: "", next: "", confirm: "" });
    onDone();
  };

  return (
    <form className="spr-form" onSubmit={submit} noValidate>
      <PasswordInput
        label="Current password"
        value={form.current}
        onChange={set("current")}
        autoComplete="current-password"
      />
      <div className="spr-form-row">
        <PasswordInput
          label="New password"
          value={form.next}
          onChange={set("next")}
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirm password"
          value={form.confirm}
          onChange={set("confirm")}
          autoComplete="new-password"
        />
      </div>
      <p className={`spr-hint ${form.next.length >= 8 ? "ok" : ""}`}>At least 8 characters</p>
      {error && <p className="spr-form-error" role="alert">{error}</p>}
      <div className="spr-form-actions">
        <button type="submit" className="spr-btn">Update password</button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function MyProfile() {
  const navigate = useNavigate();
  const { profile, photo } = useStudentProfile();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  const save = (data) => {
    if (saveProfile(data)) {
      setEditing(false);
      setNotice({ type: "success", text: "Your profile was updated." });
    } else {
      setNotice({
        type: "error",
        text: "Your profile could not be saved. Free up browser storage and try again.",
      });
    }
  };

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
      setNotice(
        savePhoto(dataUrl)
          ? { type: "success", text: "Profile picture updated." }
          : {
              type: "error",
              text: "The picture could not be saved. Free up browser storage and try again.",
            }
      );
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const deletePhoto = () => {
    removePhoto();
    setNotice({ type: "success", text: "Profile picture removed." });
  };

  const personal = [
    { Icon: Mail, label: "Email", value: profile.email },
    { Icon: Phone, label: "Phone", value: `+91 ${profile.phone}` },
    { Icon: CalendarDays, label: "Date of birth", value: formatDate(profile.dob) },
    { Icon: User, label: "Gender", value: profile.gender },
    { Icon: MapPin, label: "Address", value: profile.address || "Not added" },
    {
      Icon: Users,
      label: "Guardian",
      value: profile.guardianName
        ? `${profile.guardianName}${profile.guardianPhone ? `, +91 ${profile.guardianPhone}` : ""}`
        : "Not added",
    },
  ];

  return (
    <div className="spr-page">
      <div className="spr-container">
        <header className="spr-banner">
          <div className="spr-avatar-wrap">
            <div className="spr-avatar">
              {photo ? (
                <img src={photo} alt="Your profile" />
              ) : (
                <span aria-hidden="true">{initials(profile.name)}</span>
              )}
            </div>
            <button
              type="button"
              className="spr-camera"
              onClick={() => fileRef.current?.click()}
              aria-label="Change profile picture"
            >
              <Camera size={15} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          </div>

          <div className="spr-banner-text">
            <h1>{profile.name}</h1>
            <p>{profile.studentId} &middot; {academic.course}</p>
            <span className="spr-pill">{academic.status}</span>
            {photo && (
              <button type="button" className="spr-remove-photo" onClick={deletePhoto}>
                <Trash2 size={13} aria-hidden="true" /> Remove photo
              </button>
            )}
          </div>

          <button type="button" className="spr-btn" onClick={() => setEditing(true)}>
            <Pencil size={16} />
            Edit Profile
          </button>
        </header>

        {notice && (
          <div className={`spr-notice spr-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="spr-summary" aria-label="Quick summary">
          {stats.map(({ Icon, title, value, note, path }) => (
            <button
              key={title}
              type="button"
              className="spr-tile is-link"
              onClick={() => navigate(path)}
            >
              <span className="spr-tile-icon" aria-hidden="true">
                <Icon size={24} />
              </span>
              <span className="spr-tile-text">
                <span className="spr-tile-title">{title}</span>
                <strong>{value}</strong>
                <span className="spr-tile-note">{note}</span>
              </span>
            </button>
          ))}
        </section>

        <div className="spr-grid">
          <section className="spr-card" aria-labelledby="spr-personal">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><User size={19} /></span>
              <h2 id="spr-personal">Personal Information</h2>
            </div>
            <dl className="spr-list">
              {personal.map(({ Icon, label, value }) => (
                <div key={label}>
                  <dt><Icon size={16} aria-hidden="true" /> {label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="spr-card" aria-labelledby="spr-academic">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><GraduationCap size={19} /></span>
              <h2 id="spr-academic">Course &amp; Batch</h2>
            </div>
            <dl className="spr-list">
              <div><dt><BookOpen size={16} aria-hidden="true" /> Course</dt><dd>{academic.course}</dd></div>
              <div><dt><Users size={16} aria-hidden="true" /> Batch</dt><dd>{academic.batch}</dd></div>
              <div><dt><CalendarDays size={16} aria-hidden="true" /> Class days</dt><dd>{academic.classDays}</dd></div>
              <div><dt><CalendarDays size={16} aria-hidden="true" /> Joined on</dt><dd>{formatDate(academic.joined)}</dd></div>
            </dl>
            <div className="spr-card-actions">
              <button type="button" className="spr-btn spr-btn-outline" onClick={() => navigate("/student/courses")}>
                My Courses
              </button>
              <button type="button" className="spr-btn" onClick={() => navigate("/student/my-batch")}>
                My Batch
              </button>
            </div>
          </section>

          <section className="spr-card spr-wide" aria-labelledby="spr-password">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><Pencil size={19} /></span>
              <h2 id="spr-password">Change Password</h2>
            </div>
            <PasswordCard
              onDone={() => setNotice({ type: "success", text: "Your password was updated." })}
            />
          </section>
        </div>
      </div>

      {editing && (
        <EditModal profile={profile} onSave={save} onClose={() => setEditing(false)} />
      )}
    </div>
  );
}

export default MyProfile;