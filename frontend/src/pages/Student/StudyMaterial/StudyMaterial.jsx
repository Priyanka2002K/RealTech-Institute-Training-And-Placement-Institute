import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Eye,
  File as FileIcon,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Presentation,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

import {
  dayOffset,
  loadList,
  logActivity,
  seedCourses,
  useStoredList,
} from "../../../services/adminData";

import "./StudyMaterial.css";

/* ---------------------------------------------------------
   DATA
   Materials are saved through the shared data layer
   (services/adminData.js, key "materials"). Only the details
   of each file are stored in the browser. When your backend is
   ready, upload the real file and save its URL as `fileUrl`.
--------------------------------------------------------- */

const seedMaterials = [
  { id: 1, title: "Python Basic Notes", course: "Python Programming", type: "PDF", size: "2.4 MB", uploadedBy: "Admin", date: dayOffset(-1), description: "Variables, data types, loops and functions with worked examples." },
  { id: 2, title: "Web Development Slides", course: "Web Development", type: "PPT", size: "5.1 MB", uploadedBy: "Admin", date: dayOffset(-3), description: "Slides from the HTML and CSS sessions, including layout exercises." },
  { id: 3, title: "Database Notes", course: "Database Management", type: "PDF", size: "1.8 MB", uploadedBy: "Admin", date: dayOffset(-5), description: "Normalization, keys and basic SQL queries." },
  { id: 4, title: "Python Practice Sheet", course: "Python Programming", type: "Image", size: "640 KB", uploadedBy: "Admin", date: dayOffset(-8), description: "Twenty practice questions to solve before the next class." },
  { id: 5, title: "DSA Lecture Recording", course: "Data Structures & Algorithm", type: "Video", size: "148 MB", uploadedBy: "Admin", date: dayOffset(-10), description: "Recording of the arrays and linked lists session." },
  { id: 6, title: "Aptitude Formula Sheet", course: "Soft Skills & Aptitude", type: "DOC", size: "320 KB", uploadedBy: "Admin", date: dayOffset(-12), description: "Quick reference for percentages, ratios and time and work." },
  { id: 7, title: "JavaScript Cheat Sheet", course: "Web Development", type: "PDF", size: "900 KB", uploadedBy: "Admin", date: dayOffset(-14), description: "Common array, string and DOM methods in one place." },
  { id: 8, title: "SQL Joins Explained", course: "Database Management", type: "PPT", size: "3.2 MB", uploadedBy: "Admin", date: dayOffset(-18), description: "Inner, left, right and full joins with diagrams." },
  { id: 9, title: "Pandas Introduction", course: "Python Programming", type: "PDF", size: "2.9 MB", uploadedBy: "Admin", date: dayOffset(-21), description: "Loading, cleaning and summarizing data with Pandas." },
  { id: 10, title: "Interview Preparation Guide", course: "Soft Skills & Aptitude", type: "DOC", size: "410 KB", uploadedBy: "Admin", date: dayOffset(-26), description: "Common questions and how to answer them." },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const STEP = 6;
const TYPES = ["PDF", "PPT", "DOC", "Image", "Video"];
const TYPE_ICONS = { PDF: FileText, PPT: Presentation, DOC: FileIcon, Image: ImageIcon, Video };
const EXT_TYPE = {
  pdf: "PDF",
  ppt: "PPT",
  pptx: "PPT",
  doc: "DOC",
  docx: "DOC",
  png: "Image",
  jpg: "Image",
  jpeg: "Image",
  webp: "Image",
  mp4: "Video",
  webm: "Video",
};
const MAX_BYTES = 50 * 1024 * 1024;

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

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

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="ssm-modal-overlay" onClick={onClose}>
      <div
        className="ssm-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ssm-modal-header">
          <h3>{title}</h3>
          <button type="button" className="ssm-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function PreviewModal({ item, onClose, onDownload, onDelete }) {
  const Icon = TYPE_ICONS[item.type] || FileIcon;

  return (
    <Modal title={item.title} onClose={onClose}>
      <div className={`ssm-preview ssm-type-${item.type.toLowerCase()}`}>
        <Icon size={44} aria-hidden="true" />
        <span>{item.type} file &middot; {item.size}</span>
      </div>

      <p className="ssm-desc">{item.description || "No description added."}</p>

      <dl className="ssm-details">
        <div><dt>Course</dt><dd>{item.course}</dd></div>
        <div><dt>Uploaded by</dt><dd>{item.uploadedBy}</dd></div>
        <div><dt>Uploaded on</dt><dd>{formatDate(item.date)}</dd></div>
      </dl>

      <div className="ssm-form-actions">
        <button type="button" className="ssm-btn ssm-btn-danger" onClick={() => onDelete(item)}>
          <Trash2 size={16} /> Delete
        </button>
        <button type="button" className="ssm-btn" onClick={() => onDownload(item)}>
          <Download size={16} /> Download
        </button>
      </div>
    </Modal>
  );
}

function UploadForm({ courses, onSave, onClose }) {
  const [form, setForm] = useState({ title: "", course: courses[0] || "", description: "" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!EXT_TYPE[ext]) {
      setError(`Allowed files: ${Object.keys(EXT_TYPE).join(", ")}.`);
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("The file is larger than 50 MB.");
      return;
    }
    setError("");
    setFile({ name: f.name, size: f.size, type: EXT_TYPE[ext] });
    setForm((prev) => ({ ...prev, title: prev.title || f.name.replace(/\.[^.]+$/, "") }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!file) return setError("Choose a file to upload.");
    if (!form.title.trim()) return setError("Enter a title.");
    if (!form.course) return setError("Choose a course.");
    onSave({
      title: form.title.trim(),
      course: form.course,
      type: file.type,
      size: formatSize(file.size),
      description: form.description.trim(),
      uploadedBy: "Admin",
      date: dayOffset(0),
    });
  };

  return (
    <Modal title="Upload study material" onClose={onClose}>
      <form className="ssm-form" onSubmit={submit} noValidate>
        <div className="ssm-field">
          File
          {file ? (
            <span className="ssm-meta" style={{ margin: 0 }}>
              <Paperclip size={15} aria-hidden="true" />
              {file.name} &middot; {formatSize(file.size)}
              <button
                type="button"
                className="ssm-btn ssm-btn-outline ssm-btn-small"
                onClick={() => setFile(null)}
              >
                Remove
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="ssm-btn ssm-btn-outline"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} /> Choose a file
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept={Object.keys(EXT_TYPE).map((x) => `.${x}`).join(",")}
            hidden
            onChange={pick}
          />
        </div>

        <label>
          Title
          <input name="title" value={form.title} onChange={change} placeholder="e.g. Python Basic Notes" />
        </label>

        <label>
          Course
          <select name="course" value={form.course} onChange={change}>
            {courses.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Description <small>(optional)</small>
          <textarea name="description" value={form.description} onChange={change} placeholder="What does this file cover?" />
        </label>

        {error && <p className="ssm-form-error" role="alert">{error}</p>}

        <div className="ssm-form-actions">
          <button type="button" className="ssm-btn ssm-btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="ssm-btn"><Upload size={16} /> Upload</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function StudyMaterial() {
  const [materials, setMaterials] = useStoredList("materials", seedMaterials);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("All");
  const [type, setType] = useState("All");
  const [shown, setShown] = useState(STEP);
  const [openId, setOpenId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);

  const courses = useMemo(() => [...new Set(materials.map((m) => m.course))], [materials]);

  /* courses the admin can upload to: every active course plus the ones already in use */
  const uploadCourses = useMemo(() => {
    const active = loadList("courses", seedCourses)
      .filter((c) => c.status === "Active")
      .map((c) => c.name);
    return [...new Set([...active, ...courses])];
  }, [courses]);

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
          (!q || m.title.toLowerCase().includes(q) || m.course.toLowerCase().includes(q))
      )
      .sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
  }, [materials, search, course, type]);

  const rows = visible.slice(0, shown);
  const opened = openId ? materials.find((m) => m.id === openId) : null;

  const tiles = [
    { Icon: FileText, title: "Total Materials", value: materials.length, note: "Uploaded so far" },
    { Icon: BookOpen, title: "Courses", value: courses.length, note: "With study material", tone: "purple" },
    { Icon: Upload, title: "New This Week", value: materials.filter((m) => isNew(m.date)).length, note: "Added in 7 days", tone: "green" },
    { Icon: FileIcon, title: "File Types", value: new Set(materials.map((m) => m.type)).size, note: "PDF, slides, video and more", tone: "blue" },
  ];

  const resetFilters = () => {
    setSearch("");
    setCourse("All");
    setType("All");
    setShown(STEP);
  };

  const saveMaterial = (data) => {
    setMaterials((prev) => [{ ...data, id: Date.now() }, ...prev]);
    logActivity({ type: "assignment", title: "Study material uploaded", sub: `${data.title} – ${data.course}` });
    resetFilters();
    setUploading(false);
    setNotice({ type: "success", text: `${data.title} was uploaded.` });
  };

  const removeMaterial = (item) => {
    if (window.confirm(`Delete “${item.title}”? Students will no longer see it.`)) {
      setMaterials((prev) => prev.filter((m) => m.id !== item.id));
      setOpenId(null);
      setNotice({ type: "success", text: `${item.title} was deleted.` });
    }
  };

  /* Demo files have no real attachment yet, so a small text file is
     downloaded. Replace this with item.fileUrl from your API. */
  const download = (item) => {
    const blob = new Blob(
      [`${item.title}\n${item.course}\nUploaded by ${item.uploadedBy} on ${formatDate(item.date)}\n\n(Demo file. Connect your API to download the real ${item.type}.)`],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.title}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ type: "success", text: `Downloading “${item.title}”.` });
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
              <h1>Study Materials</h1>
              <p>Upload notes, slides, practice sheets and recordings for your students.</p>
            </div>
          </div>

          <div className="ssm-actions">
            <button type="button" className="ssm-btn" onClick={() => setUploading(true)}>
              <Plus size={18} />
              Upload Material
            </button>
          </div>
        </header>

        {notice && (
          <div className={`ssm-notice ssm-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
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

            <button type="button" className="ssm-reset" onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </section>

        {rows.length === 0 ? (
          <div className="ssm-empty">
            {materials.length === 0
              ? "No study material yet. Press Upload Material to add the first file."
              : "No study material matches your filters."}
          </div>
        ) : (
          <ul className="ssm-grid" aria-live="polite">
            {rows.map((m) => {
              const Icon = TYPE_ICONS[m.type] || FileIcon;
              return (
                <li key={m.id} className="ssm-item">
                  <div className="ssm-item-top">
                    <span className={`ssm-file-icon ssm-type-${m.type.toLowerCase()}`} aria-hidden="true">
                      <Icon size={22} />
                    </span>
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
                    <button
                      type="button"
                      className="ssm-btn ssm-btn-danger ssm-btn-small"
                      aria-label={`Delete ${m.title}`}
                      title="Delete"
                      onClick={() => removeMaterial(m)}
                    >
                      <Trash2 size={15} />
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
          onDelete={removeMaterial}
        />
      )}

      {uploading && (
        <UploadForm courses={uploadCourses} onSave={saveMaterial} onClose={() => setUploading(false)} />
      )}
    </div>
  );
}

export default StudyMaterial;