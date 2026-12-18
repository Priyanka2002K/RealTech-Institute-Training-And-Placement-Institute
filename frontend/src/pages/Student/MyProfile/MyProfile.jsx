import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  Camera,
  CreditCard,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Layers,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  User,
  UserRound,
  X,
} from "lucide-react";

import Dropdown from "../../../components/Common/Dropdown";
import {
  changeStudentPassword,
  getSession,
  updateSession,
} from "../../../services/authService";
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
   Profile and photo come from studentProfileService (saved per
   student in localStorage). The course and batch below match the
   My Batch and Fees pages; replace them with your API response.
--------------------------------------------------------- */

const ACADEMIC = {
  course: "Data Analysis Using AI",
  batch: "Batch 01",
  courses: 3,
};

const PREF_LIST = [
  { key: "classReminders", title: "Class reminders", text: "Get reminded before every online class." },
  { key: "feeAlerts", title: "Fee reminders", text: "Be told before an installment is due." },
  { key: "assignmentAlerts", title: "Assignment reminders", text: "Be told before a deadline." },
  { key: "announcements", title: "Announcements", text: "Receive institute announcements and holidays." },
];

const DEFAULT_PREFS = {
  classReminders: true,
  feeAlerts: true,
  assignmentAlerts: true,
  announcements: true,
};

const GENDER_OPTIONS = ["Female", "Male", "Other"].map((g) => ({ value: g, label: g }));

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const prefsKey = () => `realtech_student_prefs:${getSession()?.email || "guest"}`;
const digits = (v) => String(v ?? "").replace(/\D/g, "");

const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not added";

const loadPrefs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(prefsKey()));
    if (saved && typeof saved === "object") return { ...DEFAULT_PREFS, ...saved };
  } catch {
    /* use the defaults */
  }
  return DEFAULT_PREFS;
};

const storePrefs = (prefs) => {
  try {
    localStorage.setItem(prefsKey(), JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function Modal({ title, onClose, children }) {
  return (
    <div className="spr-modal-overlay" onClick={onClose}>
      <div
        className="spr-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="spr-modal-header">
          <h3>{title}</h3>
          <button type="button" className="spr-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function EditModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone,
    dob: profile.dob,
    gender: profile.gender,
    address: profile.address,
    guardianName: profile.guardianName,
    guardianPhone: profile.guardianPhone,
  });
  const [error, setError] = useState("");

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };
  const change = (e) => setField(e.target.name, e.target.value);

  const submit = (e) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    if (!form.name.trim()) return setError("Enter your name.");
    if (digits(form.phone).length !== 10) return setError("Enter a 10-digit phone number.");
    if (form.dob && form.dob > today) return setError("Date of birth cannot be in the future.");
    if (!form.guardianName.trim()) return setError("Enter your guardian's name.");
    if (digits(form.guardianPhone).length !== 10) return setError("Enter a 10-digit guardian phone number.");
    onSave({
      ...form,
      name: form.name.trim(),
      phone: digits(form.phone),
      address: form.address.trim(),
      guardianName: form.guardianName.trim(),
      guardianPhone: digits(form.guardianPhone),
    });
  };

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form className="spr-form" onSubmit={submit} noValidate>
        <label>
          Full name
          <input name="name" value={form.name} onChange={change} maxLength={60} autoFocus />
        </label>
        <div className="spr-form-row">
          <label>
            Phone
            <input name="phone" type="tel" value={form.phone} onChange={change} />
          </label>
          <label>
            Date of birth
            <input name="dob" type="date" value={form.dob} onChange={change} />
          </label>
        </div>
        <label>
          Gender
          <Dropdown
            label="Gender"
            value={form.gender}
            options={GENDER_OPTIONS}
            onChange={(v) => setField("gender", v)}
          />
        </label>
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
    </Modal>
  );
}

function PasswordField({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label>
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
    setForm((prev) => ({ ...prev, [name]: e.target.value }));
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.current) return setError("Enter your current password.");
    if (form.next.length < 8) return setError("The new password must be at least 8 characters.");
    if (!/[A-Z]/.test(form.next) || !/[a-z]/.test(form.next) || !/[0-9]/.test(form.next)) {
      return setError("Include one uppercase letter, one lowercase letter and one number.");
    }
    if (form.next !== form.confirm) return setError("Passwords don’t match.");
    try {
      changeStudentPassword(form.current, form.next);
    } catch (err) {
      return setError(err.message);
    }
    setForm({ current: "", next: "", confirm: "" });
    onDone();
  };

  return (
    <section className="spr-card spr-wide" aria-labelledby="spr-pass">
      <div className="spr-card-head">
        <span className="spr-card-icon" aria-hidden="true"><ShieldCheck size={19} /></span>
        <h2 id="spr-pass">Change password</h2>
      </div>
      <form className="spr-form" onSubmit={submit} noValidate>
        <PasswordField label="Current password" value={form.current} onChange={set("current")} autoComplete="current-password" />
        <div className="spr-form-row">
          <PasswordField label="New password" value={form.next} onChange={set("next")} autoComplete="new-password" />
          <PasswordField label="Confirm new password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
        </div>
        <p className={`spr-hint ${form.next.length >= 8 ? "ok" : ""}`}>
          At least 8 characters with an uppercase letter, a lowercase letter and a number.
        </p>
        {error && <p className="spr-form-error" role="alert">{error}</p>}
        <div className="spr-form-actions">
          <button type="submit" className="spr-btn">Update password</button>
        </div>
      </form>
    </section>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function MyProfile() {
  const navigate = useNavigate();
  const { profile, photo } = useStudentProfile();
  const [prefs, setPrefs] = useState(loadPrefs);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return setNotice({ type: "error", text: "Choose an image file (PNG or JPG)." });
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return setNotice({ type: "error", text: "The picture is larger than 5 MB." });
    }
    try {
      const dataUrl = await fileToAvatar(file);
      setNotice(
        savePhoto(dataUrl)
          ? { type: "success", text: "Profile picture updated." }
          : { type: "error", text: "The picture could not be saved. Free up browser storage and try again." }
      );
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const deletePhoto = () => {
    removePhoto();
    setNotice({ type: "success", text: "Profile picture removed." });
  };

  const saveDetails = (data) => {
    if (!saveProfile({ ...profile, ...data })) {
      return setNotice({ type: "error", text: "Your profile could not be saved. Free up browser storage and try again." });
    }
    updateSession({ name: data.name }); // the navbar and sidebar show this name
    setEditing(false);
    setNotice({ type: "success", text: "Your profile was saved." });
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    if (!storePrefs(next)) {
      return setNotice({ type: "error", text: "The preference could not be saved." });
    }
    setPrefs(next);
    setNotice({ type: "success", text: "Preference saved." });
  };

  const tiles = [
    { Icon: Layers, title: "My Batch", value: ACADEMIC.batch, note: ACADEMIC.course, path: "/student/my-batch" },
    { Icon: GraduationCap, title: "My Courses", value: ACADEMIC.courses, note: "Enrolled courses", path: "/student/courses" },
    { Icon: CreditCard, title: "Fees", value: "View", note: "Installments and receipts", path: "/student/fees" },
  ];

  return (
    <div className="spr-page">
      <div className="spr-container">
        <header className="spr-banner">
          <div className="spr-avatar-wrap">
            <div className="spr-avatar">
              {photo ? <img src={photo} alt="Your profile" /> : initials(profile.name)}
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
            <p>{profile.studentId} &middot; {profile.email}</p>
            <span className="spr-pill">Active student</span>
            {photo && (
              <button type="button" className="spr-remove-photo" onClick={deletePhoto}>
                <Trash2 size={13} aria-hidden="true" /> Remove photo
              </button>
            )}
          </div>

          <button type="button" className="spr-btn" onClick={() => setEditing(true)}>
            <Pencil size={16} />
            Edit profile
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

        <section className="spr-summary" aria-label="Quick links">
          {tiles.map(({ Icon, title, value, note, path }) => (
            <button key={title} type="button" className="spr-tile is-link" onClick={() => navigate(path)}>
              <span className="spr-tile-icon" aria-hidden="true"><Icon size={24} /></span>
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
              <h2 id="spr-personal">Personal details</h2>
            </div>
            <dl className="spr-list">
              <div><dt><Mail size={16} aria-hidden="true" /> Email</dt><dd>{profile.email}</dd></div>
              <div><dt><Phone size={16} aria-hidden="true" /> Phone</dt><dd>+91 {profile.phone}</dd></div>
              <div><dt><CalendarDays size={16} aria-hidden="true" /> Date of birth</dt><dd>{formatDate(profile.dob)}</dd></div>
              <div><dt><User size={16} aria-hidden="true" /> Gender</dt><dd>{profile.gender || "Not added"}</dd></div>
              <div><dt><MapPin size={16} aria-hidden="true" /> Address</dt><dd>{profile.address || "Not added"}</dd></div>
            </dl>
          </section>

          <section className="spr-card" aria-labelledby="spr-academic">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><GraduationCap size={19} /></span>
              <h2 id="spr-academic">Academic details</h2>
            </div>
            <dl className="spr-list">
              <div><dt><Hash size={16} aria-hidden="true" /> Student ID</dt><dd>{profile.studentId}</dd></div>
              <div><dt><GraduationCap size={16} aria-hidden="true" /> Course</dt><dd>{ACADEMIC.course}</dd></div>
              <div><dt><Layers size={16} aria-hidden="true" /> Batch</dt><dd>{ACADEMIC.batch}</dd></div>
              <div><dt><ShieldCheck size={16} aria-hidden="true" /> Status</dt><dd>Active</dd></div>
            </dl>
          </section>

          <section className="spr-card" aria-labelledby="spr-guardian">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><UserRound size={19} /></span>
              <h2 id="spr-guardian">Guardian details</h2>
            </div>
            <dl className="spr-list">
              <div><dt><User size={16} aria-hidden="true" /> Name</dt><dd>{profile.guardianName}</dd></div>
              <div><dt><Phone size={16} aria-hidden="true" /> Phone</dt><dd>+91 {profile.guardianPhone}</dd></div>
            </dl>
            <div className="spr-card-actions">
              <button type="button" className="spr-btn spr-btn-outline" onClick={() => setEditing(true)}>
                <Pencil size={15} /> Update details
              </button>
            </div>
          </section>

          <section className="spr-card" aria-labelledby="spr-prefs">
            <div className="spr-card-head">
              <span className="spr-card-icon" aria-hidden="true"><Bell size={19} /></span>
              <h2 id="spr-prefs">Notification preferences</h2>
            </div>
            <ul className="spr-prefs">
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
                    className={`spr-switch ${prefs[p.key] ? "on" : ""}`}
                    onClick={() => togglePref(p.key)}
                  />
                </li>
              ))}
            </ul>
          </section>

          <PasswordCard onDone={() => setNotice({ type: "success", text: "Your password was updated." })} />
        </div>
      </div>

      {editing && (
        <EditModal profile={profile} onSave={saveDetails} onClose={() => setEditing(false)} />
      )}
    </div>
  );
}

export default MyProfile;