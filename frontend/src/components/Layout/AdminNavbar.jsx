import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search, X } from "lucide-react";

import { getSession } from "../../services/authService";
import { searchAll } from "../../services/adminData";
import { useAdminSearch } from "../../hooks/useAdminSearch";
import { usePhoto } from "../../services/profileService";
import "./AdminNavbar.css";

/* Replace with your API / notification state later */
const UNREAD_NOTIFICATIONS = 3;

/* Pages whose table is filtered live by the navbar search */
const SEARCH_PAGES = {
  "/admin/students": "students",
  "/admin/courses": "courses",
  "/admin/fees": "fees",
};

/* Result groups shown when searching from any other page */
const GROUPS = [
  { key: "students", label: "Students", path: "/admin/students", pick: (s) => s.name, line: (s) => ({ main: s.name, sub: `${s.id} · ${s.course} · ${s.batch}` }) },
  { key: "courses", label: "Courses", path: "/admin/courses", pick: (c) => c.name, line: (c) => ({ main: c.name, sub: `${c.id} · ${c.code} · ${c.duration}` }) },
  { key: "fees", label: "Fees", path: "/admin/fees", pick: (r) => r.student, line: (r) => ({ main: r.student, sub: `${r.id} · ${r.course} · ${r.batch}` }) },
];

/* Typing a page name still jumps to that page */
const SEARCH_TARGETS = [
  { words: ["dashboard", "home", "overview"], path: "/admin/dashboard" },
  { words: ["student"], path: "/admin/students" },
  { words: ["course"], path: "/admin/courses" },
  { words: ["batch"], path: "/admin/batches" },
  { words: ["attendance"], path: "/admin/attendance" },
  { words: ["fee", "payment", "invoice"], path: "/admin/fees" },
  { words: ["material", "study", "notes"], path: "/admin/study-materials" },
  { words: ["assignment", "homework"], path: "/admin/assignments" },
  { words: ["calendar", "event", "holiday", "schedule"], path: "/admin/calendar" },
  { words: ["notification", "announcement", "message"], path: "/admin/notifications" },
  { words: ["report", "analytics"], path: "/admin/reports" },
  { words: ["setting"], path: "/admin/settings" },
  { words: ["help", "support", "faq"], path: "/admin/help" },
  { words: ["profile", "account", "password"], path: "/admin/profile" },
];

const DEFAULT_PLACEHOLDER =
  "Search students, batches, courses, assignments, payments...";

const findPage = (q) =>
  SEARCH_TARGETS.find((t) =>
    t.words.some((w) => q.includes(w) || (q.length >= 3 && w.startsWith(q)))
  );

function AdminNavbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const section = SEARCH_PAGES[pathname]; // "students" | "courses" | "fees" | undefined

  const [urlQ, setUrlQ] = useAdminSearch();
  const [local, setLocal] = useState("");
  const [open, setOpen] = useState(false);
  const [missed, setMissed] = useState(false);
  const wrapRef = useRef(null);

  const name = getSession()?.name || "Admin";
  const photo = usePhoto();

  /* on a searchable page the URL is the single source of truth */
  const value = section ? urlQ : local;

  /* a new page starts with a clean search box and a closed list */
  useEffect(() => {
    setLocal("");
    setOpen(false);
    setMissed(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* grouped results, only when searching from a non-searchable page */
  const results = useMemo(
    () => (section || !local.trim() ? null : searchAll(local)),
    [section, local]
  );
  const total = results
    ? GROUPS.reduce((sum, g) => sum + results[g.key].length, 0)
    : 0;

  const onChange = (e) => {
    const v = e.target.value;
    setMissed(false);
    if (section) {
      setUrlQ(v);
    } else {
      setLocal(v);
      setOpen(true);
    }
  };

  const clear = () => {
    setMissed(false);
    if (section) setUrlQ("");
    else {
      setLocal("");
      setOpen(false);
    }
  };

  const goTo = (path, q) => {
    setOpen(false);
    setLocal("");
    navigate(q ? `${path}?q=${encodeURIComponent(q)}` : path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = value.trim().toLowerCase();
    if (!q) return;

    const found = searchAll(q);
    const first = GROUPS.find((g) => found[g.key].length > 0);
    const page = findPage(q);

    if (section) {
      /* the table is already filtering live; Enter only jumps away when
         nothing matches anywhere but the text names another page */
      if (!first && page) goTo(page.path);
      return;
    }
    if (first) goTo(first.path, value.trim());
    else if (page) goTo(page.path);
    else setMissed(true);
  };

  const placeholder = section
    ? `Search ${section}...`
    : missed
      ? "No records or pages found. Try a name, course or fee"
      : DEFAULT_PLACEHOLDER;

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-search-wrap" ref={wrapRef}>
        <form className="admin-navbar-search" onSubmit={handleSearch} role="search">
          <Search size={19} aria-hidden="true" />
          <input
            type="text"
            placeholder={placeholder}
            aria-label="Search the admin panel"
            aria-expanded={open && Boolean(results)}
            autoComplete="off"
            value={value}
            onChange={onChange}
            onFocus={() => !section && local.trim() && setOpen(true)}
          />
          {value && (
            <button
              type="button"
              className="admin-navbar-clear"
              onClick={clear}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </form>

        {open && results && (
          <div className="admin-search-results" role="listbox" aria-label="Search results">
            {total === 0 ? (
              <p className="admin-search-empty">
                No students, courses or fees match &ldquo;{local.trim()}&rdquo;.
              </p>
            ) : (
              GROUPS.map((g) => {
                const list = results[g.key];
                if (list.length === 0) return null;
                return (
                  <div className="admin-search-group" key={g.key}>
                    <div className="admin-search-group-head">
                      <strong>
                        {g.label} ({list.length})
                      </strong>
                      <button type="button" onClick={() => goTo(g.path, local.trim())}>
                        View all
                      </button>
                    </div>
                    {list.slice(0, 4).map((item) => {
                      const { main, sub } = g.line(item);
                      return (
                        <button
                          type="button"
                          role="option"
                          className="admin-search-item"
                          key={`${g.key}-${item.id}`}
                          onClick={() => goTo(g.path, g.pick(item))}
                        >
                          <span>{main}</span>
                          <small>{sub}</small>
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <div className="admin-navbar-right">
        <button
          type="button"
          className="navbar-icon-btn notification-btn"
          aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
          onClick={() => navigate("/admin/notifications")}
        >
          <Bell size={20} />
          {UNREAD_NOTIFICATIONS > 0 && (
            <span className="notification-badge">{UNREAD_NOTIFICATIONS}</span>
          )}
        </button>

        <span className="navbar-divider" aria-hidden="true" />

        <Link
          to="/admin/profile"
          className="navbar-profile"
          style={{ textDecoration: "none" }}
          aria-label="Open your profile"
        >
          <div className="navbar-profile-avatar">
            {photo ? <img src={photo} alt="" /> : name[0].toUpperCase()}
          </div>

          <div className="navbar-profile-info">
            <h4>{name}</h4>
            <p>Administrator</p>
          </div>

          <ChevronDown size={16} />
        </Link>
      </div>
    </header>
  );
}

export default AdminNavbar;