import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Mic, Search, User, X } from "lucide-react";

import { logout } from "../../services/authService";
import { initials, useStudentProfile } from "../../services/studentProfileService";
import "./StudentNavbar.css";

/* The search box jumps to the page that matches what you type */
const SEARCH_TARGETS = [
  { words: ["dashboard", "home"], path: "/student/dashboard" },
  { words: ["profile", "account", "password"], path: "/student/profile" },
  { words: ["course", "subject"], path: "/student/courses" },
  { words: ["batch", "class", "teacher", "meeting", "schedule"], path: "/student/my-batch" },
  { words: ["assignment", "homework", "marks"], path: "/student/assignments" },
  { words: ["fee", "payment", "receipt"], path: "/student/fees" },
  { words: ["material", "study", "notes"], path: "/student/study-material" },
  { words: ["notification", "announcement"], path: "/student/notifications" },
];

const DEFAULT_PLACEHOLDER = "Search classes, teachers, materials...";

/* Voice search needs the browser's speech API (Chrome, Edge, Safari) */
const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

/* Unread count saved by the Notifications page (3 until it has been opened) */
const readUnreadCount = () => {
  try {
    const saved = localStorage.getItem("studentNotifications");
    if (!saved) return 3;
    const notifications = JSON.parse(saved);
    if (!Array.isArray(notifications)) return 3;
    return notifications.filter((n) => !n.read).length;
  } catch {
    return 3;
  }
};

function StudentNavbar() {
  const navigate = useNavigate();
  const { profile, photo } = useStudentProfile();

  const [query, setQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(readUnreadCount);
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const recognizer = useRef(null);
  const menuRef = useRef(null);

  /* the Notifications page tells us when the unread count changes */
  useEffect(() => {
    const updateUnreadCount = (event) => {
      if (typeof event.detail === "number") {
        setUnreadCount(event.detail);
      }
    };

    window.addEventListener("notifications-updated", updateUnreadCount);

    return () => {
      window.removeEventListener("notifications-updated", updateUnreadCount);
    };
  }, []);

  /* the "not found" hint disappears by itself */
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(t);
  }, [message]);

  /* stop listening when the navbar goes away */
  useEffect(() => {
    const ref = recognizer;
    return () => ref.current?.abort();
  }, []);

  /* profile menu: close on outside click or Escape */
  useEffect(() => {
    if (!menuOpen) return undefined;
    const outside = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  /* finds the page for some text, and opens it */
  const search = (text) => {
    const q = text.trim().toLowerCase();
    if (!q) return;
    const target = SEARCH_TARGETS.find((t) =>
      t.words.some((w) => q.includes(w) || (q.length >= 3 && w.startsWith(q)))
    );
    setQuery("");
    setMessage(target ? "" : "No page found. Try classes, fees or assignments");
    if (target) navigate(target.path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    search(query);
  };

  const toggleVoice = () => {
    if (!SpeechRecognition) {
      setMessage("Voice search is not supported in this browser");
      return;
    }
    if (listening) {
      recognizer.current?.stop();
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onstart = () => {
      setListening(true);
      setMessage("");
    };
    rec.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setQuery(text);
      search(text);
    };
    rec.onerror = (event) =>
      setMessage(
        event.error === "not-allowed"
          ? "Allow microphone access to use voice search"
          : "Could not hear you. Try again"
      );
    rec.onend = () => setListening(false);
    recognizer.current = rec;
    rec.start();
  };

  const openPage = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="student-navbar">
      <form className="student-navbar-search" onSubmit={handleSearch} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="text"
          placeholder={listening ? "Listening..." : message || DEFAULT_PLACEHOLDER}
          aria-label="Search your portal"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setMessage("");
          }}
        />
        {query && (
          <button
            type="button"
            className="student-navbar-clear"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
        <button
          type="button"
          className={`student-navbar-mic ${listening ? "is-listening" : ""}`}
          onClick={toggleVoice}
          aria-label={listening ? "Stop voice search" : "Search by voice"}
          aria-pressed={listening}
        >
          <Mic size={17} />
        </button>
      </form>

      <div className="student-navbar-right">
        <button
          type="button"
          className="student-navbar-bell"
          aria-label={`Notifications, ${unreadCount} unread`}
          onClick={() => navigate("/student/notifications")}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="student-navbar-badge">{unreadCount}</span>
          )}
        </button>

        <div className="student-navbar-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="student-navbar-profile"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="student-navbar-avatar">
              {photo ? <img src={photo} alt="" /> : initials(profile.name)}
            </span>
            <span className="student-navbar-info">
              <h4>{profile.name}</h4>
              <p>Student</p>
            </span>
            <ChevronDown size={16} aria-hidden="true" className="student-navbar-chevron" />
          </button>

          {menuOpen && (
            <div className="student-navbar-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => openPage("/student/profile")}>
                <User size={16} aria-hidden="true" /> My Profile
              </button>
              <button type="button" role="menuitem" onClick={() => openPage("/student/notifications")}>
                <Bell size={16} aria-hidden="true" /> Notifications
              </button>
              <button type="button" role="menuitem" className="is-danger" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default StudentNavbar;