import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ClipboardList,
  IndianRupee,
  Megaphone,
  Search,
  Trash2,
  X,
} from "lucide-react";

import "./Notifications.css";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
--------------------------------------------------------- */

const at = (dayOffset, hour, minute) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

/* `action` says which page the button inside a notification opens */
const initialNotifications = [
  { id: 1, type: "Assignment", title: "Assignment deadline is close", message: "Your Python Project assignment is due in two days. Submit it from the Assignments page before the deadline.", date: at(0, 9, 30), read: false, action: { label: "Open assignments", path: "/student/assignments" } },
  { id: 2, type: "Fee", title: "Fee installment due soon", message: "Your second fee installment is due this week. You can pay online from the Fees page.", date: at(0, 8, 10), read: false, action: { label: "Go to fees", path: "/student/fees" } },
  { id: 3, type: "Class", title: "Class timing changed", message: "Web Development class on Thursday now starts at 03:00 PM instead of 02:00 PM. The meeting link stays the same.", date: at(-1, 17, 45), read: false, action: { label: "View my batch", path: "/student/my-batch" } },
  { id: 4, type: "Material", title: "New study material added", message: "Python Basic Notes (PDF) has been uploaded for your batch.", date: at(-1, 11, 20), read: true, action: { label: "Open study material", path: "/student/study-material" } },
  { id: 5, type: "Announcement", title: "Holiday announcement", message: "The institute will remain closed on Friday for the festival holiday. Classes resume on Monday.", date: at(-2, 11, 30), read: true, action: null },
  { id: 6, type: "Assignment", title: "Assignment graded", message: "Your Database Design assignment has been reviewed. Open the assignment to see your marks and feedback.", date: at(-3, 15, 0), read: true, action: { label: "See my marks", path: "/student/assignments" } },
  { id: 7, type: "Announcement", title: "Workshop on Cloud Technologies", message: "A hands-on workshop on Cloud Technologies is planned for next week. All students of Batch 01 can take part.", date: at(-4, 10, 0), read: true, action: null },
  { id: 8, type: "Fee", title: "Payment received", message: "We received your fee payment of ₹30,000. Thank you. The receipt is available in your payment history.", date: at(-6, 14, 5), read: true, action: { label: "View receipt", path: "/student/fees" } },
  { id: 9, type: "Class", title: "Online class reminder", message: "Python Programming starts at 10:00 AM tomorrow on Google Meet.", date: at(-7, 18, 0), read: true, action: { label: "View my batch", path: "/student/my-batch" } },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const STEP = 6;
const STORAGE_KEY = "studentNotifications";
const TABS = ["All", "Unread", "Announcement", "Fee", "Assignment", "Class", "Material"];
const TYPE_ICONS = {
  Announcement: Megaphone,
  Fee: IndianRupee,
  Assignment: ClipboardList,
  Class: CalendarDays,
  Material: BookOpen,
};

/* Reads the saved list. If it is missing or damaged, start with the demo list. */
const loadNotifications = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialNotifications;
  } catch {
    return initialNotifications;
  }
};

const formatStamp = (iso) => {
  const d = new Date(iso);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const days = Math.round((startOfToday - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}, ${time}`;
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function DetailsModal({ item, onClose, onOpen }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="snt-modal-overlay" onClick={onClose}>
      <div
        className="snt-modal"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="snt-modal-header">
          <h3>{item.title}</h3>
          <button type="button" className="snt-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="snt-modal-meta">
          <span className={`snt-type snt-type-${item.type.toLowerCase()}`}>{item.type}</span>
          <span>{formatStamp(item.date)}</span>
        </div>

        <p className="snt-modal-text">{item.message}</p>

        <div className="snt-form-actions">
          <button type="button" className="snt-btn snt-btn-outline" onClick={onClose}>
            Close
          </button>
          {item.action && (
            <button type="button" className="snt-btn" onClick={() => onOpen(item.action.path)}>
              {item.action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState(loadNotifications);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const [openId, setOpenId] = useState(null);
  const unread = items.filter((n) => !n.read).length;

  /* save every change, and tell the navbar how many are unread */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full or blocked: the page keeps working in memory */
    }

    window.dispatchEvent(
      new CustomEvent("notifications-updated", {
        detail: items.filter((n) => !n.read).length,
      })
    );
  }, [items]);

  const countFor = (t) => {
    if (t === "All") return items.length;
    if (t === "Unread") return unread;
    return items.filter((n) => n.type === t).length;
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter(
        (n) =>
          (tab === "All" || (tab === "Unread" ? !n.read : n.type === tab)) &&
          (!q || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q))
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [items, tab, search]);

  const rows = visible.slice(0, shown);
  const opened = openId ? items.find((n) => n.id === openId) : null;

  const setRead = (id, read) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read } : n)));

  const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  const remove = (id) => setItems((prev) => prev.filter((n) => n.id !== id));

  const open = (n) => {
    setRead(n.id, true);
    setOpenId(n.id);
  };

  const changeTab = (t) => {
    setTab(t);
    setShown(STEP);
  };

  const tabLabel = (t) =>
    ({
      Announcement: "Announcements",
      Class: "Classes",
      Material: "Materials",
      Fee: "Fees",
      Assignment: "Assignments",
    })[t] || t;

  return (
    <div className="snt-page">
      <div className="snt-container">
        <header className="snt-head">
          <div className="snt-title-row">
            <span className="snt-title-icon" aria-hidden="true">
              <Bell size={30} strokeWidth={1.8} />
            </span>
            <div className="snt-title-text">
              <h1>Notifications</h1>
              <p>
                {unread > 0
                  ? `You have ${unread} unread ${unread === 1 ? "notification" : "notifications"}.`
                  : "You are all caught up."}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="snt-btn snt-btn-outline snt-btn-dark"
            onClick={markAll}
            disabled={unread === 0}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        </header>

        <section className="snt-toolbar-card" aria-label="Search and filters">
          <div className="snt-tabs" role="group" aria-label="Filter notifications">
            {TABS.map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => changeTab(t)}>
                {tabLabel(t)}
                <span>{countFor(t)}</span>
              </button>
            ))}
          </div>

          <label className="snt-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search notifications"
              aria-label="Search notifications"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShown(STEP);
              }}
            />
          </label>
        </section>

        {rows.length === 0 ? (
          <div className="snt-empty">
            <Bell size={30} aria-hidden="true" />
            <p>No notifications to show here.</p>
          </div>
        ) : (
          <ul className="snt-list" aria-live="polite">
            {rows.map((n) => {
              const Icon = TYPE_ICONS[n.type] || Bell;
              return (
                <li key={n.id} className={`snt-item ${n.read ? "" : "is-unread"}`}>
                  <span className={`snt-item-icon snt-type-${n.type.toLowerCase()}`} aria-hidden="true">
                    <Icon size={20} />
                  </span>

                  <button type="button" className="snt-item-body" onClick={() => open(n)}>
                    <span className="snt-item-top">
                      <strong>{n.title}</strong>
                      {!n.read && <span className="snt-dot" aria-label="Unread" />}
                    </span>
                    <span className="snt-item-text">{n.message}</span>
                    <span className="snt-item-meta">
                      <span className={`snt-type snt-type-${n.type.toLowerCase()}`}>{n.type}</span>
                      {formatStamp(n.date)}
                    </span>
                  </button>

                  <div className="snt-item-actions">
                    {n.action && (
                      <button
                        type="button"
                        className="snt-btn snt-btn-outline snt-btn-small"
                        onClick={() => {
                          setRead(n.id, true);
                          navigate(n.action.path);
                        }}
                      >
                        {n.action.label}
                      </button>
                    )}
                    <button
                      type="button"
                      className="snt-icon-btn"
                      title="Mark as read"
                      aria-label={`Mark ${n.title} as read`}
                      onClick={() => setRead(n.id, true)}
                    >
                      <CheckCheck size={16} />
                    </button>
                    <button
                      type="button"
                      className="snt-icon-btn is-danger"
                      title="Delete"
                      aria-label={`Delete ${n.title}`}
                      onClick={() => remove(n.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {visible.length > shown && (
          <div className="snt-more">
            <button type="button" className="snt-btn snt-btn-outline" onClick={() => setShown(shown + STEP)}>
              Show more ({visible.length - shown} left)
            </button>
          </div>
        )}
      </div>

      {opened && (
        <DetailsModal
          item={opened}
          onClose={() => setOpenId(null)}
          onOpen={(path) => navigate(path)}
        />
      )}
    </div>
  );
}

export default Notifications;