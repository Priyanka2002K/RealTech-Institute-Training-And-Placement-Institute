import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Bell,
  Bold,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  EllipsisVertical,
  Eye,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Megaphone,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Underline,
  Upload,
  UserRound,
  Users,
  X,
  FileText,
  Check,
ChevronDown,
} from "lucide-react";

import "./Notifications.css";

/* ---------------------------------------------------------
   DATA
   Replace these with your API response (fetch in useEffect).
--------------------------------------------------------- */

const at = (dayOffset, hour, minute) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const ADMIN = { name: "Admin", role: "Administrator" };
const PRIYA = { name: "Priya Sharma", role: "Coordinator" };

const BATCHES = ["Web Development Batch", "Btech-01", "Btech-02", "Bcs-01", "Bcs-02", "BCA-01", "MCA-01", "Bcom-01"];
const STUDENT_NAMES = ["Rahul Sharma", "Priya Varma", "Riya Singh", "Neha Patel", "Amit Gupta", "Rohit Kumar", "Anjali Kumar", "Vikas Gupta", "Sachin Mehta"];
const GROUP_AUDIENCES = ["All Students & Faculty", "All Students", "All Faculty", "Pending Fee Students"];

const initialNotifications = [
  { id: 1, type: "Announcement", title: "Assignment submission deadline", audience: "All Students", sentBy: PRIYA, date: at(-1, 15, 45), status: "Sent", message: "The last date for assignment submission is this Friday. Please upload your work before **11:59 PM**.", attachment: null },
  { id: 2, type: "Fee Reminder", title: "Fee Payment Reminder", audience: "Pending Fee Students", sentBy: PRIYA, date: at(1, 10, 0), status: "Scheduled", message: "Kindly clear your pending fees before the end of this month.", attachment: null },
  { id: 3, type: "Announcement", title: "Holiday Announcement", audience: "All Students & Faculty", sentBy: PRIYA, date: at(-2, 11, 30), status: "Sent", message: "The institute will remain closed on Friday for the festival holiday. Classes resume on Monday.", attachment: null },
  { id: 4, type: "Batch Update", title: "Batch Schedule Update", audience: "Web Development Batch", sentBy: PRIYA, date: at(-3, 9, 0), status: "Draft", message: "Changes in web development batch timing from next Monday:\n- Morning session: 10:00 AM to 11:30 AM\n- Lab session: 2:00 PM to 3:30 PM", attachment: null },
  { id: 5, type: "Announcement", title: "Exam Schedule Released", audience: "All Students", sentBy: PRIYA, date: at(-4, 14, 15), status: "Sent", message: "The mid term exam schedule is now available on the student portal.", attachment: { name: "midterm-schedule.pdf", size: 182000 } },
  { id: 6, type: "Reminder", title: "Class attendance reminder", audience: "All Students", sentBy: PRIYA, date: at(-5, 8, 45), status: "Sent", message: "Please mark your attendance at the start of every class.", attachment: null },
  { id: 7, type: "Announcement", title: "Upcoming Workshop on Cloud Technologies", audience: "All Students & Faculty", sentBy: ADMIN, date: at(3, 10, 0), status: "Scheduled", message: "We are excited to announce a hands-on workshop on **Cloud Technologies**. All interested students and faculty members are encouraged to participate.", attachment: null },
  { id: 8, type: "Assignment Reminder", title: "Database Design due soon", audience: "Bcs-01", sentBy: PRIYA, date: at(-7, 16, 0), status: "Sent", message: "Your Database Design assignment is due in two days. Submit it from the Assignments page.", attachment: null },
  { id: 9, type: "Notification", title: "Welcome to the new batch", audience: "Btech-02", sentBy: ADMIN, date: at(-8, 10, 10), status: "Sent", message: "Welcome to Btech-02! Your first class starts on Monday at 10:00 AM.", attachment: null },
  { id: 10, type: "Fee Reminder", title: "Second installment due", audience: "Pending Fee Students", sentBy: PRIYA, date: at(-10, 12, 0), status: "Sent", message: "The second fee installment is due this week. Please pay at the accounts office or online.", attachment: null },
  { id: 11, type: "Announcement", title: "Library timings changed", audience: "All Students & Faculty", sentBy: ADMIN, date: at(-12, 9, 30), status: "Draft", message: "The library will now be open from 9:00 AM to 6:00 PM on weekdays.", attachment: null },
  { id: 12, type: "Notification", title: "Placement drive registration", audience: "Rohit Kumar", sentBy: PRIYA, date: at(-14, 13, 20), status: "Sent", message: "Registration for the campus placement drive is open. Please confirm your interest by Friday.", attachment: null },
];

const initialReminders = [
  { id: "assignment", title: "Assignment Reminder", description: "Remind students about upcoming assignment deadlines.", recipients: 248, type: "Assignment Reminder", audience: "All Students", scheduledFor: at(2, 10, 0) },
  { id: "fee", title: "Fee Reminder", description: "Notify students about pending fee payments.", recipients: 312, type: "Fee Reminder", audience: "Pending Fee Students", scheduledFor: at(3, 10, 0) },
];

const QUICK_ACTIONS = [
  { mode: "notification", Icon: Send, title: "Send Notification", text: "Send quick updates to students, faculty or batches." },
  { mode: "announcement", Icon: Megaphone, title: "Create Announcement", text: "Publish important notices for all users." },
  { mode: "batch", Icon: Users, title: "Send Batch Notification", text: "Notify specific batches or course groups." },
  { mode: "student", Icon: UserRound, title: "Send Student Notification", text: "Send personalized messages to individual students." },
];

const MODES = {
  notification: { label: "Notification", short: "Notification", type: "Notification" },
  announcement: { label: "Announcement", short: "Announcement", type: "Announcement" },
  batch: { label: "Batch Notification", short: "Batch", type: "Batch Update" },
  student: { label: "Student Notification", short: "Student", type: "Notification" },
};

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const PAGE_SIZE = 6;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "png"];
const MAX_MESSAGE = 1000;

const STATUS_FILTERS = ["All", "Sent", "Scheduled", "Draft"];
const TYPE_OPTIONS = ["Announcement", "Notification", "Batch Update", "Reminder", "Fee Reminder", "Assignment Reminder"];

const COLUMNS = [
  { key: "type", label: "Type", sortable: true },
  { key: "title", label: "Title", sortable: true },
  { key: "audience", label: "Audience", sortable: true },
  { key: "sentBy", label: "Sent By" },
  { key: "date", label: "Date", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "actions", label: "Actions" },
];

const SORTERS = {
  type: (a, b) => a.type.localeCompare(b.type),
  title: (a, b) => a.title.localeCompare(b.title),
  audience: (a, b) => a.audience.localeCompare(b.audience),
  date: (a, b) => new Date(a.date) - new Date(b.date),
  status: (a, b) => a.status.localeCompare(b.status),
};

const slug = (text) => text.toLowerCase().replace(/\s+/g, "-");

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

const toLocalInput = (iso) => {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const formatSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/* First line of a message without the formatting marks, for the table */
const plainPreview = (message) =>
  message
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|_)/g, "")
    .replace(/^(- |\d+\. )/gm, "")
    .split("\n")[0];

const modeForItem = (item) => {
  if (item.type === "Announcement") return "announcement";
  if (item.type === "Batch Update") return "batch";
  return "notification";
};

const defaultAudience = (mode) => {
  if (mode === "batch") return BATCHES[0];
  if (mode === "student") return "";
  return mode === "announcement" ? GROUP_AUDIENCES[0] : GROUP_AUDIENCES[1];
};

const audienceOptions = (mode, current) => {
  const base = mode === "batch" ? BATCHES : GROUP_AUDIENCES;
  return current && !base.includes(current) ? [...base, current] : base;
};

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/* ---------------------------------------------------------
   RICH TEXT
   The composer writes light formatting marks:
   **bold**  _italic_  __underline__  [text](https://link)
   "- " bullet lines and "1. " numbered lines.
   This renders them as real elements (no raw HTML is used).
--------------------------------------------------------- */

const INLINE_PATTERN = /(\*\*[^*]+\*\*|__[^_]+__|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

function renderInline(text, prefix) {
  return text
    .split(INLINE_PATTERN)
    .filter((part) => part !== "")
    .map((part, i) => {
      const key = `${prefix}-${i}`;
      if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
        return <strong key={key}>{part.slice(2, -2)}</strong>;
      }
      if (part.length > 4 && part.startsWith("__") && part.endsWith("__")) {
        return <u key={key}>{part.slice(2, -2)}</u>;
      }
      if (part.length > 2 && part.startsWith("_") && part.endsWith("_")) {
        return <em key={key}>{part.slice(1, -1)}</em>;
      }
      const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (link) {
        return (
          <a key={key} href={link[2]} target="_blank" rel="noreferrer noopener">
            {link[1]}
          </a>
        );
      }
      return part;
    });
}

function RichText({ text }) {
  const blocks = [];
  text.split("\n").forEach((line) => {
    if (!line.trim()) return;
    const bullet = line.match(/^- (.*)$/);
    const numbered = line.match(/^\d+\. (.*)$/);
    const kind = bullet ? "ul" : numbered ? "ol" : "p";
    const content = bullet ? bullet[1] : numbered ? numbered[1] : line;
    const last = blocks[blocks.length - 1];
    if (kind !== "p" && last && last.kind === kind) last.items.push(content);
    else blocks.push({ kind, items: [content] });
  });

  return (
    <div className="nt-rich">
      {blocks.map((block, bi) => {
        if (block.kind === "p") {
          return <p key={bi}>{renderInline(block.items[0], `b${bi}`)}</p>;
        }
        const Tag = block.kind;
        return (
          <Tag key={bi}>
            {block.items.map((item, ii) => (
              <li key={ii}>{renderInline(item, `b${bi}-${ii}`)}</li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown size={13} aria-hidden="true" />;
  return dir === "asc" ? (
    <ArrowUp size={13} aria-hidden="true" />
  ) : (
    <ArrowDown size={13} aria-hidden="true" />
  );
}

function TypePill({ type }) {
  return <span className={`nt-type nt-type-${slug(type)}`}>{type}</span>;
}

function StatusBadge({ status }) {
  return (
    <span className={`nt-status nt-status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="nt-modal-overlay" onClick={onClose}>
      <div
        className={`nt-modal ${wide ? "nt-modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="nt-modal-header">
          <h3>{title}</h3>
          <button type="button" className="nt-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function NotificationDetails({ item, onClose }) {
  return (
    <Modal title={item.title} onClose={onClose} wide>
      <dl className="nt-details">
        <div><dt>Type</dt><dd><TypePill type={item.type} /></dd></div>
        <div><dt>Audience</dt><dd>{item.audience}</dd></div>
        <div><dt>Sent by</dt><dd>{item.sentBy.name} ({item.sentBy.role})</dd></div>
        <div>
          <dt>{item.status === "Scheduled" ? "Scheduled for" : "Date"}</dt>
          <dd>{formatDate(item.date)}, {formatTime(item.date)}</dd>
        </div>
        <div><dt>Status</dt><dd><StatusBadge status={item.status} /></dd></div>
      </dl>

      <h4 className="nt-details-heading">Message</h4>
      <RichText text={item.message} />

      {item.attachment && (
        <p className="nt-details-file">
          <FileText size={16} aria-hidden="true" />
          {item.attachment.name}
          <span>{formatSize(item.attachment.size)}</span>
        </p>
      )}
    </Modal>
  );
}

function ReminderConfirm({ reminder, onConfirm, onClose }) {
  return (
    <Modal title={`Send ${reminder.title}?`} onClose={onClose}>
      <p className="nt-confirm-text">
        This sends the reminder now to <strong>{reminder.recipients} recipients</strong> ({reminder.audience}).
      </p>
      <div className="nt-form-actions">
        <button type="button" className="nt-btn nt-btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="nt-btn" onClick={onConfirm}>
          <Send size={16} />
          Send reminder
        </button>
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------
   COMPOSER
   One form for notifications, announcements, batch messages
   and student messages. The quick-action cards pick the mode.
--------------------------------------------------------- */

function Composer({ initialMode, editing, onSubmit, onClose, closeLabel }) {
  const startMode = editing ? modeForItem(editing) : initialMode;
  const [mode, setMode] = useState(startMode);
  const [form, setForm] = useState(() => ({
    title: editing?.title || "",
    audience: editing?.audience || defaultAudience(startMode),
    message: editing?.message || "",
    schedule: editing?.status === "Scheduled" ? toLocalInput(editing.date) : "",
    attachment: editing?.attachment || null,
  }));
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
const [audienceOpen, setAudienceOpen] = useState(false);
const audienceRef = useRef(null);
  const messageRef = useRef(null);
  const fileRef = useRef(null);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const changeMode = (next) => {
    setMode(next);
    setForm((prev) => ({ ...prev, audience: defaultAudience(next) }));
    setError("");
  };

  /* ----- formatting toolbar ----- */

  const wrapSelection = (before, after, placeholder) => {
    const el = messageRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = form.message.slice(s, e) || placeholder;
    const next = form.message.slice(0, s) + before + selected + after + form.message.slice(e);
    setField("message", next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };

  const formatList = (ordered) => {
    const el = messageRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const text = form.message;
    const lineStart = s === 0 ? 0 : text.lastIndexOf("\n", s - 1) + 1;
    const lineEndIndex = text.indexOf("\n", e);
    const lineEnd = lineEndIndex === -1 ? text.length : lineEndIndex;
    const lines = text
      .slice(lineStart, lineEnd)
      .split("\n")
      .map((line, i) => `${ordered ? `${i + 1}. ` : "- "}${line.replace(/^(- |\d+\. )/, "")}`);
    setField("message", text.slice(0, lineStart) + lines.join("\n") + text.slice(lineEnd));
    requestAnimationFrame(() => el.focus());
  };

  const addLink = () => {
    const url = window.prompt("Paste the link (starting with https://)");
    if (!url) return;
    if (!/^https?:\/\/\S+$/.test(url.trim())) {
      setError("Links must start with http:// or https://.");
      return;
    }
    wrapSelection("[", `](${url.trim()})`, "link text");
  };

  /* ----- attachment ----- */

  const takeFile = (file) => {
    if (!file) return;
    const extension = file.name.split(".").pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Attach a PDF, DOC, DOCX or PNG file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("The file is larger than 5 MB.");
      return;
    }
    setField("attachment", { name: file.name, size: file.size });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    takeFile(e.dataTransfer.files?.[0]);
  };

  /* ----- submit ----- */

  const scheduleIsFuture = form.schedule && new Date(form.schedule) > new Date();

  const submit = (action) => {
    if (!form.title.trim()) {
      setError("Enter a title.");
      return;
    }
    if (action === "send") {
      if (!form.audience.trim()) {
        setError(mode === "student" ? "Choose a student." : "Choose who should receive this.");
        return;
      }
      if (!form.message.trim()) {
        setError("Write a message.");
        return;
      }
      if (form.schedule && !scheduleIsFuture) {
        setError("Pick a future time, or clear the schedule to send now.");
        return;
      }
    }

    const keepsType = editing && mode === modeForItem(editing);
    onSubmit(
      {
        type: keepsType ? editing.type : MODES[mode].type,
        title: form.title.trim(),
        audience: form.audience.trim() || "Not chosen yet",
        message: form.message.trim(),
        schedule: form.schedule,
        attachment: form.attachment,
        action,
      },
      editing
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit("send");
  };

  return (
    <form className="nt-composer" onSubmit={handleSubmit} noValidate>
      <div className="nt-composer-head">
        <h2>{editing ? "Edit" : "Create"} {MODES[mode].label}</h2>
        <button
          type="button"
          className="nt-modal-close"
          onClick={onClose}
          aria-label={closeLabel}
          title={closeLabel}
        >
          <X size={20} />
        </button>
      </div>

      <div className="nt-mode-tabs" role="group" aria-label="Message type">
        {Object.entries(MODES).map(([key, value]) => (
          <button
            key={key}
            type="button"
            aria-pressed={mode === key}
            onClick={() => changeMode(key)}
          >
            {value.short}
          </button>
        ))}
      </div>

      <label className="nt-field">
        <span>Title <b aria-hidden="true">*</b></span>
        <input
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="e.g. Upcoming workshop on cloud technologies"
          maxLength={100}
        />
      </label>

      <label className="nt-field">
        <span>{mode === "student" ? "Student" : mode === "batch" ? "Batch" : "Audience"} <b aria-hidden="true">*</b></span>
        {mode === "student" ? (
          <>
            <input
              list="nt-student-list"
              value={form.audience}
              onChange={(e) => setField("audience", e.target.value)}
              placeholder="Start typing a student's name"
            />
            <datalist id="nt-student-list">
              {STUDENT_NAMES.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </>
        ) : (
         <div className="nt-audience-dropdown" ref={audienceRef}>
  <button
    type="button"
    className="nt-audience-btn"
    aria-expanded={audienceOpen}
    onClick={() => setAudienceOpen((prev) => !prev)}
  >
    <span>{form.audience || "Select Audience"}</span>
    <ChevronDown
      size={16}
      className={audienceOpen ? "rotated" : ""}
    />
  </button>

  {audienceOpen && (
    <div className="nt-audience-menu">
      {audienceOptions(mode, form.audience).map((option) => (
        <button
          type="button"
          key={option}
          className={`nt-audience-option ${
            form.audience === option ? "selected" : ""
          }`}
          onClick={() => {
            setField("audience", option);
            setAudienceOpen(false);
          }}
        >
          {option}
          {form.audience === option && <Check size={15} />}
        </button>
      ))}
    </div>
  )}
</div>
        )}
      </label>

      <div className="nt-field">
        <label htmlFor="nt-message">
          Message <b aria-hidden="true">*</b>
        </label>
        <div className="nt-editor">
          <div className="nt-toolbar" role="toolbar" aria-label="Text formatting">
            <button type="button" onClick={() => wrapSelection("**", "**", "bold text")} aria-label="Bold" title="Bold">
              <Bold size={15} />
            </button>
            <button type="button" onClick={() => wrapSelection("_", "_", "italic text")} aria-label="Italic" title="Italic">
              <Italic size={15} />
            </button>
            <button type="button" onClick={() => wrapSelection("__", "__", "underlined text")} aria-label="Underline" title="Underline">
              <Underline size={15} />
            </button>
            <span className="nt-toolbar-divider" aria-hidden="true" />
            <button type="button" onClick={() => formatList(false)} aria-label="Bulleted list" title="Bulleted list">
              <List size={15} />
            </button>
            <button type="button" onClick={() => formatList(true)} aria-label="Numbered list" title="Numbered list">
              <ListOrdered size={15} />
            </button>
            <button type="button" onClick={addLink} aria-label="Add link" title="Add link">
              <LinkIcon size={15} />
            </button>
          </div>
          <textarea
            id="nt-message"
            ref={messageRef}
            rows={6}
            maxLength={MAX_MESSAGE}
            value={form.message}
            onChange={(e) => setField("message", e.target.value)}
            placeholder="Write your message here"
          />
        </div>
        <span className="nt-counter">{form.message.length} / {MAX_MESSAGE}</span>
      </div>

      <label className="nt-field">
        <span>Schedule <em>(leave empty to send now)</em></span>
        <input
          type="datetime-local"
          value={form.schedule}
          min={toLocalInput(new Date().toISOString())}
          onChange={(e) => setField("schedule", e.target.value)}
        />
      </label>

      <div className="nt-field">
        <span>Attachment <em>(optional)</em></span>
        {form.attachment ? (
          <div className="nt-file-chip">
            <FileText size={18} aria-hidden="true" />
            <div>
              <strong>{form.attachment.name}</strong>
              <small>{formatSize(form.attachment.size)}</small>
            </div>
            <button
              type="button"
              onClick={() => setField("attachment", null)}
              aria-label="Remove attachment"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div
            className={`nt-dropzone ${dragging ? "is-dragging" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <Upload size={26} aria-hidden="true" />
            <strong>Click to upload or drag and drop</strong>
            <small>PDF, DOC, DOCX, PNG (max 5 MB)</small>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.doc,.docx,.png"
          hidden
          onChange={(e) => {
            takeFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="nt-form-error" role="alert">{error}</p>}

      <div className="nt-form-actions">
        <button type="button" className="nt-btn nt-btn-outline" onClick={() => submit("draft")}>
          Save draft
        </button>
        <button type="submit" className="nt-btn">
          <Send size={16} />
          {scheduleIsFuture ? "Schedule" : "Send / Publish"}
        </button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Notifications() {
  const isWide = useMediaQuery("(min-width: 1600px)");

  const [items, setItems] = useState(initialNotifications);
  const [reminders, setReminders] = useState(initialReminders);

  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [typeOpen, setTypeOpen] = useState(false);
const typeRef = useRef(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ key: null, dir: "asc" });
  const [page, setPage] = useState(1);

  const [composer, setComposer] = useState({ mode: "announcement", editing: null, key: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [menu, setMenu] = useState(null); // { id, style }
  const [notice, setNotice] = useState(null);

  /* close the row menu on outside click, scroll or resize */
  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    document.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  /* Escape closes the drawer */
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter(
      (n) =>
        (statusFilter === "All" || n.status === statusFilter) &&
        (typeFilter === "All" || n.type === typeFilter) &&
        (!q ||
          n.title.toLowerCase().includes(q) ||
          n.audience.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q))
    );
    /* newest first unless a column sort is chosen */
    const sorter = sort.key ? SORTERS[sort.key] : (a, b) => SORTERS.date(b, a);
    const sorted = [...filtered].sort(sorter);
    return sort.key && sort.dir === "desc" ? sorted.reverse() : sorted;
  }, [items, statusFilter, typeFilter, search, sort]);

  const countFor = (f) =>
    f === "All" ? items.length : items.filter((n) => n.status === f).length;

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const showingFrom = visible.length === 0 ? 0 : start + 1;
  const showingTo = Math.min(start + PAGE_SIZE, visible.length);

  /* Click once = ascending, again = descending, third click = newest first */
  const toggleSort = (key) =>
    setSort((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });

  const ariaSort = (col) => {
    if (!col.sortable) return undefined;
    if (sort.key !== col.key) return "none";
    return sort.dir === "asc" ? "ascending" : "descending";
  };

  const resetFilters = () => {
    setStatusFilter("All");
    setTypeFilter("All");
    setSearch("");
    setSort({ key: null, dir: "asc" });
    setPage(1);
  };

  /* ----- composer ----- */

  const openComposer = (mode, editing = null) => {
    setComposer((prev) => ({ mode, editing, key: prev.key + 1 }));
    if (!isWide) setDrawerOpen(true);
  };

  const closeComposer = () => {
    setComposer((prev) => ({ mode: "announcement", editing: null, key: prev.key + 1 }));
    setDrawerOpen(false);
  };

  const saveNotification = (data, editing) => {
    const now = new Date();
    const scheduled =
      data.action === "send" && data.schedule && new Date(data.schedule) > now;
    const status =
      data.action === "draft" ? "Draft" : scheduled ? "Scheduled" : "Sent";
    const date = scheduled ? new Date(data.schedule).toISOString() : now.toISOString();

    const fields = {
      type: data.type,
      title: data.title,
      audience: data.audience,
      message: data.message,
      attachment: data.attachment,
      status,
      date,
    };

    if (editing) {
      setItems((prev) => prev.map((n) => (n.id === editing.id ? { ...n, ...fields } : n)));
    } else {
      setItems((prev) => [{ ...fields, id: Date.now(), sentBy: ADMIN }, ...prev]);
    }

    resetFilters();
    setNotice({
      type: "success",
      text:
        status === "Draft"
          ? "Draft saved."
          : status === "Scheduled"
            ? `Scheduled for ${formatDate(date)}, ${formatTime(date)}.`
            : `Sent to ${data.audience}.`,
    });
    closeComposer();
  };

  /* ----- row actions ----- */

  const openMenu = (e, id) => {
    e.stopPropagation();
    if (menu?.id === id) {
      setMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const right = window.innerWidth - rect.right;
    const style =
      rect.bottom + 150 > window.innerHeight
        ? { bottom: window.innerHeight - rect.top + 6, right }
        : { top: rect.bottom + 6, right };
    setMenu({ id, style });
  };

  const sendNow = (item) => {
    setItems((prev) =>
      prev.map((n) =>
        n.id === item.id ? { ...n, status: "Sent", date: new Date().toISOString() } : n
      )
    );
    setMenu(null);
    setNotice({ type: "success", text: `“${item.title}” was sent to ${item.audience}.` });
  };

  const duplicate = (item) => {
    setItems((prev) => [
      { ...item, id: Date.now(), title: `${item.title} (copy)`, status: "Draft", date: new Date().toISOString(), sentBy: ADMIN },
      ...prev,
    ]);
    setMenu(null);
    setNotice({ type: "success", text: "A draft copy was created." });
  };

  const remove = (item) => {
    setMenu(null);
    if (window.confirm(`Delete “${item.title}”? This cannot be undone.`)) {
      setItems((prev) => prev.filter((n) => n.id !== item.id));
      setNotice({ type: "success", text: "Notification deleted." });
    }
  };

  /* ----- quick reminders ----- */

  const sendReminder = (reminder) => {
    const now = new Date().toISOString();
    setItems((prev) => [
      {
        id: Date.now(),
        type: reminder.type,
        title: reminder.title,
        audience: reminder.audience,
        sentBy: ADMIN,
        date: now,
        status: "Sent",
        message: reminder.description,
        attachment: null,
      },
      ...prev,
    ]);
    /* the next automatic reminder moves a week ahead */
    setReminders((prev) =>
      prev.map((r) => (r.id === reminder.id ? { ...r, scheduledFor: at(7, 10, 0) } : r))
    );
    setConfirming(null);
    setNotice({
      type: "success",
      text: `${reminder.title} sent to ${reminder.recipients} recipients.`,
    });
  };

  const menuItem = menu ? items.find((n) => n.id === menu.id) : null;

  const composerView = (
    <Composer
      key={composer.key}
      initialMode={composer.mode}
      editing={composer.editing}
      onSubmit={saveNotification}
      onClose={closeComposer}
      closeLabel={isWide ? "Clear form" : "Close"}
    />
  );

  return (
    <div className="notifications-page">
      <div className={`nt-layout ${isWide ? "has-side" : ""}`}>
        <div className="nt-main">
          {/* Header */}
          <header className="nt-page-header">
            <div className="nt-title-row">
              <span className="nt-title-icon" aria-hidden="true">
                <Bell size={30} strokeWidth={1.8} />
              </span>
              <div className="nt-title-text">
                <h1>Notifications &amp; Announcements</h1>
                <p>Communicate important updates to students, batches and faculty.</p>
              </div>
            </div>

            <div className="nt-header-actions">
              <button type="button" className="nt-btn" onClick={() => openComposer("notification")}>
                <Plus size={18} />
                Create Notification
              </button>
              <button
                type="button"
                className="nt-btn nt-btn-outline nt-btn-dark"
                onClick={() => openComposer("announcement")}
              >
                <Megaphone size={17} />
                Announcement
              </button>
            </div>
          </header>

          {notice && (
            <div className={`nt-notice nt-notice-${notice.type}`} role="status">
              <span>{notice.text}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Quick actions */}
          <section className="nt-actions" aria-label="Quick actions">
            {QUICK_ACTIONS.map(({ mode, Icon, title, text }) => (
              <button
                key={mode}
                type="button"
                className="nt-action"
                onClick={() => openComposer(mode)}
              >
                <span className="nt-action-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="nt-action-text">
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
                <ArrowRight size={18} className="nt-action-arrow" aria-hidden="true" />
              </button>
            ))}
          </section>

          {/* Quick reminders */}
          <section className="nt-reminders" aria-labelledby="reminders-heading">
            <div className="nt-reminders-head">
              <span className="nt-section-icon" aria-hidden="true">
                <Clock size={20} />
              </span>
              <div>
                <h2 id="reminders-heading">Quick Reminder</h2>
                <p>Send automated reminders to keep everyone on track.</p>
              </div>
            </div>

            <div className="nt-reminder-grid">
              {reminders.map((r) => (
                <article className="nt-reminder" key={r.id}>
                  <div className="nt-reminder-top">
                    <span className="nt-reminder-icon" aria-hidden="true">
                      <FileText size={22} />
                    </span>
                    <div className="nt-reminder-text">
                      <h3>{r.title}</h3>
                      <p>{r.description}</p>
                    </div>
                    <button
                      type="button"
                      className="nt-btn nt-btn-small"
                      onClick={() => setConfirming(r)}
                    >
                      <Send size={14} />
                      Send Reminder
                    </button>
                  </div>
                  <div className="nt-reminder-meta">
                    <span><Users size={16} aria-hidden="true" /> {r.recipients} recipients</span>
                    <span>
                      <CalendarDays size={16} aria-hidden="true" /> Scheduled: {formatDate(r.scheduledFor)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Recent notifications */}
          <section className="nt-card" aria-labelledby="recent-heading">
            <div className="nt-card-head">
              <span className="nt-section-icon" aria-hidden="true">
                <Bell size={20} />
              </span>
              <div>
                <h2 id="recent-heading">Recent Notifications</h2>
                <p>View and manage your recent notifications and announcements.</p>
              </div>
            </div>

            <div className="nt-toolbar-row">
              <div className="nt-filter-tabs" role="group" aria-label="Filter by status">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={statusFilter === f}
                    onClick={() => {
                      setStatusFilter(f);
                      setPage(1);
                    }}
                  >
                    {f}
                    <span>{countFor(f)}</span>
                  </button>
                ))}
              </div>

              <div className="nt-toolbar-controls">
                <label className="nt-search">
                  <Search size={16} />
                  <input
                    type="search"
                    placeholder="Search title, audience or message"
                    aria-label="Search notifications"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                </label>

                <div className="nt-audience-dropdown" ref={typeRef}>
  <button
    type="button"
    className="nt-audience-btn"
    aria-expanded={typeOpen}
    onClick={() => setTypeOpen((prev) => !prev)}
  >
    <span>
      {typeFilter === "All" ? "All types" : typeFilter}
    </span>
    <ChevronDown
      size={16}
      className={typeOpen ? "rotated" : ""}
    />
  </button>

  {typeOpen && (
    <div className="nt-audience-menu">
      {["All", ...TYPE_OPTIONS].map((option) => (
        <button
          type="button"
          key={option}
          className={`nt-audience-option ${
            typeFilter === option ? "selected" : ""
          }`}
          onClick={() => {
            setTypeFilter(option);
            setTypeOpen(false);
            setPage(1);
          }}
        >
          {option === "All" ? "All types" : option}
          {typeFilter === option && <Check size={15} />}
        </button>
      ))}
    </div>
  )}
</div>

                <button type="button" className="nt-reset" onClick={resetFilters}>
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </div>

            <div className="nt-table-wrapper">
              <table className="nt-table">
                <thead>
                  <tr>
                    {COLUMNS.map((col) => (
                      <th key={col.key} scope="col" aria-sort={ariaSort(col)}>
                        {col.sortable ? (
                          <button type="button" className="nt-sort" onClick={() => toggleSort(col.key)}>
                            {col.label}
                            <SortIcon active={sort.key === col.key} dir={sort.dir} />
                          </button>
                        ) : (
                          col.label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.length === 0 && (
                    <tr className="nt-empty-row">
                      <td colSpan={COLUMNS.length}>No notifications match your filters.</td>
                    </tr>
                  )}

                  {rows.map((n) => (
                    <tr key={n.id}>
                      <td data-label="Type"><TypePill type={n.type} /></td>
                      <td data-label="Title">
                        <span className="nt-title-cell">
                          <strong>{n.title}</strong>
                          <small>{plainPreview(n.message)}</small>
                        </span>
                      </td>
                      <td data-label="Audience">{n.audience}</td>
                      <td data-label="Sent By">
                        <span className="nt-stack">
                          <strong>{n.sentBy.name}</strong>
                          <small>({n.sentBy.role})</small>
                        </span>
                      </td>
                      <td data-label="Date">
                        <span className="nt-stack">
                          <strong>{formatDate(n.date)}</strong>
                          <small>{formatTime(n.date)}</small>
                        </span>
                      </td>
                      <td data-label="Status"><StatusBadge status={n.status} /></td>
                      <td data-label="Actions">
                        <div className="nt-row-actions">
                          <button
                            type="button"
                            className="nt-icon-btn"
                            aria-label={`View ${n.title}`}
                            title="View"
                            onClick={() => setViewing(n)}
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            type="button"
                            className="nt-icon-btn"
                            aria-label={`Edit ${n.title}`}
                            title="Edit"
                            onClick={() => openComposer(modeForItem(n), n)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="nt-icon-btn"
                            aria-label={`More actions for ${n.title}`}
                            aria-haspopup="menu"
                            aria-expanded={menu?.id === n.id}
                            title="More"
                            onClick={(e) => openMenu(e, n.id)}
                          >
                            <EllipsisVertical size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="nt-footer">
              <p aria-live="polite">
                Showing {showingFrom} to {showingTo} of {visible.length} notifications
              </p>

              <div className="nt-pagination">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={safePage === 1}
                  onClick={() => setPage(safePage - 1)}
                >
                  <ChevronLeft size={18} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={safePage === i + 1 ? "active" : ""}
                    aria-current={safePage === i + 1 ? "page" : undefined}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={safePage === totalPages}
                  onClick={() => setPage(safePage + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Wide screens: the composer stays beside the table */}
        {isWide && <aside className="nt-side">{composerView}</aside>}
      </div>

      {/* Smaller screens: the composer slides in from the right */}
      {!isWide && drawerOpen && (
        <div className="nt-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <aside
            className="nt-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Compose message"
            onClick={(e) => e.stopPropagation()}
          >
            {composerView}
          </aside>
        </div>
      )}

      {menuItem && (
        <div className="nt-menu" role="menu" style={menu.style} onClick={(e) => e.stopPropagation()}>
          {menuItem.status !== "Sent" && (
            <button type="button" role="menuitem" onClick={() => sendNow(menuItem)}>
              Send now
            </button>
          )}
          <button type="button" role="menuitem" onClick={() => duplicate(menuItem)}>
            Duplicate as draft
          </button>
          <button type="button" role="menuitem" className="nt-menu-danger" onClick={() => remove(menuItem)}>
            Delete
          </button>
        </div>
      )}

      {viewing && <NotificationDetails item={viewing} onClose={() => setViewing(null)} />}

      {confirming && (
        <ReminderConfirm
          reminder={confirming}
          onConfirm={() => sendReminder(confirming)}
          onClose={() => setConfirming(null)}
        />
      )}
    </div>
  );
}

export default Notifications;