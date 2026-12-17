import { useEffect, useId, useMemo, useRef, useState } from "react";
import "./StudyMaterial.css";
 import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Search,
  ImageIcon,
  Video,
  RotateCcw,
  Presentation,
  File,
  X,
} from "lucide-react";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
   Students only see materials shared with their batch.
--------------------------------------------------------- */

const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const initialMaterials = [
  { id: 1, title: "Python Basic Notes", course: "Python Programming", type: "PDF", size: "2.4 MB", uploadedBy: "Course Instructor", date: dayOffset(-1), bookmarked: true, description: "Variables, data types, loops and functions with worked examples." },
  { id: 2, title: "Web Development Slides", course: "Web Development", type: "PPT", size: "5.1 MB", uploadedBy: "Course Instructor", date: dayOffset(-3), bookmarked: false, description: "Slides from the HTML and CSS sessions, including layout exercises." },
  { id: 3, title: "Database Notes", course: "Database Management", type: "PDF", size: "1.8 MB", uploadedBy: "Course Instructor", date: dayOffset(-5), bookmarked: false, description: "Normalization, keys and basic SQL queries." },
  { id: 4, title: "Python Practice Sheet", course: "Python Programming", type: "Image", size: "640 KB", uploadedBy: "Course Instructor", date: dayOffset(-8), bookmarked: true, description: "Twenty practice questions to solve before the next class." },
  { id: 5, title: "DSA Lecture Recording", course: "Data Structures & Algorithm", type: "Video", size: "148 MB", uploadedBy: "Course Instructor", date: dayOffset(-10), bookmarked: false, description: "Recording of the arrays and linked lists session." },
  { id: 6, title: "Aptitude Formula Sheet", course: "Soft Skills & Aptitude", type: "DOC", size: "320 KB", uploadedBy: "Course Instructor", date: dayOffset(-12), bookmarked: false, description: "Quick reference for percentages, ratios and time and work." },
  { id: 7, title: "JavaScript Cheat Sheet", course: "Web Development", type: "PDF", size: "900 KB", uploadedBy: "Course Instructor", date: dayOffset(-14), bookmarked: false, description: "Common array, string and DOM methods in one place." },
  { id: 8, title: "SQL Joins Explained", course: "Database Management", type: "PPT", size: "3.2 MB", uploadedBy: "Course Instructor", date: dayOffset(-18), bookmarked: false, description: "Inner, left, right and full joins with diagrams." },
  { id: 9, title: "Pandas Introduction", course: "Python Programming", type: "PDF", size: "2.9 MB", uploadedBy: "Course Instructor", date: dayOffset(-21), bookmarked: false, description: "Loading, cleaning and summarizing data with Pandas." },
  { id: 10, title: "Interview Preparation Guide", course: "Soft Skills & Aptitude", type: "DOC", size: "410 KB", uploadedBy: "Course Instructor", date: dayOffset(-26), bookmarked: false, description: "Common questions and how to answer them." },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const STEP = 6;
const TYPES = ["PDF", "PPT", "DOC", "Image", "Video"];
const TYPE_ICONS = { PDF: FileText, PPT: Presentation, DOC: File, Image: ImageIcon, Video: Video };

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const isNew = (iso) => iso >= dayOffset(-7);

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

/* Custom dropdown so the hover colour follows the theme
   (a native <select> list is drawn by the browser, in blue). */
function Dropdown({ label, value, options, onChange }) {
  const id = useId();
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (v) => {
    onChange(v);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[active].value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div className="ssm-dropdown" ref={wrapRef}>
      <button
        type="button"
        className="ssm-dropdown-btn"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span>{selected.label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <ul className="ssm-dropdown-menu" id={`${id}-list`} role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`ssm-dropdown-option ${i === active ? "is-active" : ""} ${
                o.value === value ? "is-selected" : ""
              }`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o.value)}
            >
              {o.label}
              {o.value === value && <Check size={15} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PreviewModal({ item, onClose, onDownload, onBookmark }) {
  const Icon = TYPE_ICONS[item.type] || File;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="ssm-modal-overlay" onClick={onClose}>
      <div className="ssm-modal" role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.stopPropagation()}>
        <div className="ssm-modal-header">
          <h3>{item.title}</h3>
          <button type="button" className="ssm-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className={`ssm-preview ssm-type-${item.type.toLowerCase()}`}>
          <Icon size={44} aria-hidden="true" />
          <span>{item.type} file &middot; {item.size}</span>
        </div>

        <p className="ssm-desc">{item.description}</p>

        <dl className="ssm-details">
          <div><dt>Course</dt><dd>{item.course}</dd></div>
          <div><dt>Shared by</dt><dd>{item.uploadedBy}</dd></div>
          <div><dt>Uploaded on</dt><dd>{formatDate(item.date)}</dd></div>
        </dl>

        <div className="ssm-form-actions">
          <button type="button" className="ssm-btn ssm-btn-outline" onClick={() => onBookmark(item.id)}>
            <Bookmark size={16} fill={item.bookmarked ? "currentColor" : "none"} />
            {item.bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button type="button" className="ssm-btn" onClick={() => onDownload(item)}>
            <Download size={16} /> Download
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function StudyMaterial() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("All");
  const [type, setType] = useState("All");
  const [onlySaved, setOnlySaved] = useState(false);
  const [shown, setShown] = useState(STEP);
  const [openId, setOpenId] = useState(null);
  const [notice, setNotice] = useState(null);

  const courses = useMemo(() => [...new Set(materials.map((m) => m.course))], [materials]);

  const courseOptions = [
    { value: "All", label: "All courses" },
    ...courses.map((c) => ({ value: c, label: c })),
  ];
  const typeOptions = [
    { value: "All", label: "All file types" },
    ...TYPES.map((t) => ({ value: t, label: t })),
  ];

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials
      .filter(
        (m) =>
          (course === "All" || m.course === course) &&
          (type === "All" || m.type === type) &&
          (!onlySaved || m.bookmarked) &&
          (!q || m.title.toLowerCase().includes(q) || m.course.toLowerCase().includes(q))
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [materials, search, course, type, onlySaved]);

  const rows = visible.slice(0, shown);
  const opened = openId ? materials.find((m) => m.id === openId) : null;

  const tiles = [
    { Icon: FileText, title: "Total Materials", value: materials.length, note: "Shared with your batch" },
    { Icon: BookOpen, title: "Courses", value: courses.length, note: "With study material", tone: "purple" },
    { Icon: Bookmark, title: "Bookmarked", value: materials.filter((m) => m.bookmarked).length, note: "Saved for later", tone: "amber" },
    { Icon: Download, title: "New This Week", value: materials.filter((m) => isNew(m.date)).length, note: "Added in 7 days", tone: "green" },
  ];

  const resetFilters = () => {
    setSearch("");
    setCourse("All");
    setType("All");
    setOnlySaved(false);
    setShown(STEP);
  };

  const toggleBookmark = (id) =>
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, bookmarked: !m.bookmarked } : m)));

  /* Demo files have no real attachment yet, so a small text file is
     downloaded. Replace this with the file URL from your API. */
  const download = (item) => {
    const blob = new Blob(
      [`${item.title}\n${item.course}\nShared by ${item.uploadedBy} on ${formatDate(item.date)}\n\n(Demo file. Connect your API to download the real ${item.type}.)`],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.title}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Downloading “${item.title}”.`);
  };

  return (
    <div className="ssm-page">
      <div className="ssm-container">
        <header className="ssm-head">
          <div className="ssm-title-row">
            <span className="ssm-title-icon" aria-hidden="true">
              <BookOpen size={30} strokeWidth={1.8} />
            </span>
            <div className="ssm-title-text">
              <h1>Study Material</h1>
              <p>Notes, slides, practice sheets and recordings shared by your instructors.</p>
            </div>
          </div>
        </header>

        {notice && (
          <div className="ssm-notice ssm-notice-success" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="ssm-summary" aria-label="Study material summary">
          {tiles.map(({ Icon, title, value, note, tone }) => (
            <div className="ssm-tile" key={title}>
              <div className={`ssm-tile-icon ${tone ? `tone-${tone}` : ""}`}><Icon size={24} /></div>
              <div className="ssm-tile-text">
                <p className="ssm-tile-title">{title}</p>
                <h3>{value}</h3>
                <span className="ssm-tile-note">{note}</span>
              </div>
            </div>
          ))}
        </section>

        <section className="ssm-toolbar-card" aria-label="Search and filters">
          <div className="ssm-toolbar">
            <label className="ssm-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search by title or course"
                aria-label="Search study material"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setShown(STEP); }}
              />
            </label>

            <Dropdown
              label="Filter by course"
              value={course}
              options={courseOptions}
              onChange={(v) => { setCourse(v); setShown(STEP); }}
            />

            <Dropdown
              label="Filter by file type"
              value={type}
              options={typeOptions}
              onChange={(v) => { setType(v); setShown(STEP); }}
            />

            <div className="ssm-tabs" role="group" aria-label="Saved filter">
              <button type="button" aria-pressed={onlySaved} onClick={() => { setOnlySaved((s) => !s); setShown(STEP); }}>
                <Bookmark size={14} fill={onlySaved ? "currentColor" : "none"} /> Bookmarked
              </button>
            </div>

            <button type="button" className="ssm-reset" onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </section>

        {rows.length === 0 ? (
          <div className="ssm-empty">No study material matches your filters.</div>
        ) : (
          <ul className="ssm-grid" aria-live="polite">
            {rows.map((m) => {
              const Icon = TYPE_ICONS[m.type] || File;
              return (
                <li key={m.id} className="ssm-item">
                  <div className="ssm-item-top">
                    <span className={`ssm-file-icon ssm-type-${m.type.toLowerCase()}`} aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <button
                      type="button"
                      className={`ssm-bookmark ${m.bookmarked ? "is-on" : ""}`}
                      aria-pressed={m.bookmarked}
                      aria-label={m.bookmarked ? `Remove bookmark from ${m.title}` : `Bookmark ${m.title}`}
                      onClick={() => toggleBookmark(m.id)}
                    >
                      <Bookmark size={18} fill={m.bookmarked ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <h2>
                    {m.title}
                    {isNew(m.date) && <span className="ssm-new">New</span>}
                  </h2>
                  <p className="ssm-course">{m.course}</p>
                  <p className="ssm-meta">
                    <span className={`ssm-badge ssm-type-${m.type.toLowerCase()}`}>{m.type}</span>
                    {m.size} &middot; {formatDate(m.date)}
                  </p>

                  <div className="ssm-item-actions">
                    <button type="button" className="ssm-btn ssm-btn-outline ssm-btn-small" onClick={() => setOpenId(m.id)}>
                      <Eye size={15} /> View
                    </button>
                    <button type="button" className="ssm-btn ssm-btn-small" onClick={() => download(m)}>
                      <Download size={15} /> Download
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="ssm-more">
          <p aria-live="polite">Showing {rows.length} of {visible.length} materials</p>
          {visible.length > shown && (
            <button type="button" className="ssm-btn ssm-btn-outline" onClick={() => setShown(shown + STEP)}>
              Show more
            </button>
          )}
        </div>
      </div>

      {opened && (
        <PreviewModal
          item={opened}
          onClose={() => setOpenId(null)}
          onDownload={download}
          onBookmark={toggleBookmark}
        />
      )}
    </div>
  );
}

export default StudyMaterial;