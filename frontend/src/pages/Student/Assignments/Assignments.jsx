import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  Paperclip,
  RotateCcw,
  Search,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";

import "./Assignments.css";

/* DATE HELPERS */

const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const initialAssignments = [
  {
    id: "AS002",
    title: "Python Project",
    course: "Python Programming",
    description: "Create a command line expense tracker in Python. Submit the .py file or a zip of the project.",
    assignedOn: dayOffset(-7),
    dueDate: dayOffset(2),
    maxMarks: 50,
    status: "Pending",
    submission: null,
    grade: null,
    feedback: "",
  },
  {
    id: "AS001",
    title: "HTML Basics",
    course: "Web Development",
    description: "Build a personal profile page using semantic HTML. Submit the HTML file.",
    assignedOn: dayOffset(-5),
    dueDate: dayOffset(5),
    maxMarks: 20,
    status: "Pending",
    submission: null,
    grade: null,
    feedback: "",
  },
  {
    id: "AS007",
    title: "Loops and Functions",
    course: "Python Programming",
    description: "Solve ten practice problems on loops and functions.",
    assignedOn: dayOffset(-2),
    dueDate: dayOffset(9),
    maxMarks: 15,
    status: "Pending",
    submission: null,
    grade: null,
    feedback: "",
  },
  {
    id: "AS008",
    title: "Resume Draft",
    course: "Soft Skills & Aptitude",
    description: "Prepare a one page resume and upload it as a PDF.",
    assignedOn: dayOffset(-12),
    dueDate: dayOffset(-3),
    maxMarks: 10,
    status: "Pending",
    submission: null,
    grade: null,
    feedback: "",
  },
  {
    id: "AS003",
    title: "Database Design",
    course: "Database Management",
    description: "Design an ER diagram and tables for a library system.",
    assignedOn: dayOffset(-14),
    dueDate: dayOffset(-2),
    maxMarks: 30,
    status: "Graded",
    submission: {
      fileName: "library-er.pdf",
      note: "ER diagram with six tables.",
      submittedOn: dayOffset(-3),
    },
    grade: 26,
    feedback: "Good use of keys. Add a table for fines next time.",
  },
  {
    id: "AS004",
    title: "Java Program",
    course: "Data Structures & Algorithm",
    description: "Write a program that uses stacks to check balanced brackets.",
    assignedOn: dayOffset(-10),
    dueDate: dayOffset(1),
    maxMarks: 25,
    status: "Submitted",
    submission: {
      fileName: "brackets.zip",
      note: "",
      submittedOn: dayOffset(-1),
    },
    grade: null,
    feedback: "",
  },
  {
    id: "AS005",
    title: "CSS Layouts",
    course: "Web Development",
    description: "Recreate a landing page with flexbox and grid.",
    assignedOn: dayOffset(-20),
    dueDate: dayOffset(-9),
    maxMarks: 20,
    status: "Graded",
    submission: {
      fileName: "landing.zip",
      note: "Includes mobile layout.",
      submittedOn: dayOffset(-10),
    },
    grade: 18,
    feedback: "Clean layout and good spacing.",
  },
];

const TABS = ["All", "Pending", "Submitted", "Graded", "Overdue"];
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED = [
  "pdf", "doc", "docx", "zip", "py",
  "html", "png", "jpg", "jpeg", "txt",
];

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const daysLeft = (iso) => {
  const today = new Date(`${dayOffset(0)}T00:00:00`);
  return Math.round(
    (new Date(`${iso}T00:00:00`) - today) / 86400000
  );
};

const isOverdue = (a) =>
  a.status === "Pending" && daysLeft(a.dueDate) < 0;

const stateOf = (a) =>
  isOverdue(a) ? "Overdue" : a.status;

const PILL = {
  Pending: "warn",
  Submitted: "info",
  Graded: "good",
  Overdue: "bad",
};

const dueText = (a) => {
  if (a.status !== "Pending") {
    return `Due ${formatDate(a.dueDate)}`;
  }

  const left = daysLeft(a.dueDate);

  if (left < 0) {
    return `${-left} ${-left === 1 ? "day" : "days"} overdue`;
  }

  if (left === 0) return "Due today";

  return `${left} ${left === 1 ? "day" : "days"} left`;
};

const formatSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/* STATUS PILL */

function Pill({ label }) {
  return (
    <span className={`sas-pill sas-pill-${PILL[label]}`}>
      {label}
    </span>
  );
}

/* CUSTOM ORANGE COURSE DROPDOWN */

function CourseDropdown({ courses, value, onChange }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const options = ["All", ...courses];
  const selectedLabel = value === "All" ? "All courses" : value;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const chooseCourse = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div
      className={`sas-course-dropdown ${open ? "is-open" : ""}`}
      ref={dropdownRef}
    >
      <button
        type="button"
        className="sas-course-trigger"
        aria-label="Filter by course"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selectedLabel}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="sas-course-menu"
          role="listbox"
          aria-label="Courses"
        >
          {options.map((option) => {
            const label =
              option === "All" ? "All courses" : option;
            const selected = value === option;

            return (
              <button
                type="button"
                role="option"
                aria-selected={selected}
                className={`sas-course-option ${
                  selected ? "is-selected" : ""
                }`}
                key={option}
                onClick={() => chooseCourse(option)}
              >
                <span>{label}</span>
                {selected && (
                  <Check size={16} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* MODAL */

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="sas-modal-overlay" onClick={onClose}>
      <div
        className="sas-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sas-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="sas-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* SUBMISSION MODAL */

function SubmitModal({ item, onSubmit, onClose }) {
  const [file, setFile] = useState(
    item.submission
      ? {
          name: item.submission.fileName,
          size: null,
          rawFile: item.submission.file || null,
        }
      : null
  );

  const [note, setNote] = useState(
    item.submission?.note || ""
  );

  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const late = isOverdue(item);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";

    if (!f) return;

    setError("");

    const ext = f.name.split(".").pop().toLowerCase();

    if (!ALLOWED.includes(ext)) {
      setError(`Attach one of: ${ALLOWED.join(", ")}.`);
      return;
    }

    if (f.size > MAX_FILE_BYTES) {
      setError("The file is larger than 10 MB.");
      return;
    }

    setFile({
      name: f.name,
      size: f.size,
      rawFile: f,
    });
  };

  const submit = (e) => {
    e.preventDefault();

    if (!file) {
      setError("Attach your work before submitting.");
      return;
    }

    const action = item.submission
      ? "save your updated submission"
      : "submit this assignment";

    if (!window.confirm(`Are you sure you want to ${action}?`)) {
      return;
    }

    onSubmit(item.id, {
      fileName: file.name,
      file: file.rawFile || item.submission?.file || null,
      fileSize: file.size ?? item.submission?.fileSize ?? null,
      note: note.trim(),
      submittedOn: dayOffset(0),
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <Modal
      title={
        item.submission
          ? `Edit submission: ${item.title}`
          : `Submit: ${item.title}`
      }
      onClose={onClose}
    >
      {late && (
        <p className="sas-warning">
          <TriangleAlert size={16} aria-hidden="true" />
          The due date has passed. Your submission will be marked as late.
        </p>
      )}

      <form className="sas-form" onSubmit={submit} noValidate>
        <div className="sas-field">
          Your file

          {file ? (
            <div className="sas-file-chip">
              <Paperclip size={16} aria-hidden="true" />
              <span>
                <strong>{file.name}</strong>
                {file.size && (
                  <small>{formatSize(file.size)}</small>
                )}
              </span>
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Remove file"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="sas-dropzone"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={24} aria-hidden="true" />
              <strong>Click to choose a file</strong>
              <small>
                PDF, DOC, DOCX, ZIP, PY, HTML, PNG, JPG (max 10 MB)
              </small>
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx,.zip,.py,.html,.png,.jpg,.jpeg,.txt"
            hidden
            onChange={pick}
          />
        </div>

        <label>
          Note for your instructor{" "}
          <span className="sas-optional">(optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            placeholder="Anything your instructor should know"
          />
        </label>

        {error && (
          <p className="sas-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="sas-form-actions">
          <button
            type="button"
            className="sas-btn sas-btn-outline"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="sas-btn">
            <Upload size={16} />
            {item.submission ? "Save submission" : "Submit assignment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* DETAILS MODAL */

function DetailsModal({ item, onClose, onSubmit }) {
  const state = stateOf(item);
  const canSubmit = item.status !== "Graded";

  return (
    <Modal title={item.title} onClose={onClose}>
      <dl className="sas-details">
        <div>
          <dt>Course</dt>
          <dd>{item.course}</dd>
        </div>
        <div>
          <dt>Assigned on</dt>
          <dd>{formatDate(item.assignedOn)}</dd>
        </div>
        <div>
          <dt>Due date</dt>
          <dd>{formatDate(item.dueDate)}</dd>
        </div>
        <div>
          <dt>Maximum marks</dt>
          <dd>{item.maxMarks}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd><Pill label={state} /></dd>
        </div>

        {item.grade !== null && (
          <div>
            <dt>Your marks</dt>
            <dd>{item.grade} / {item.maxMarks}</dd>
          </div>
        )}
      </dl>

      <h4 className="sas-subhead">Instructions</h4>
      <p className="sas-text">{item.description}</p>

      {item.submission && (
        <>
          <h4 className="sas-subhead">Your submission</h4>
          <div className="sas-file-chip">
            <Paperclip size={16} aria-hidden="true" />
            <span>
              <strong>{item.submission.fileName}</strong>
              <small>
                Submitted on {formatDate(item.submission.submittedOn)}
                {item.submission.submittedAt &&
                  ` at ${new Date(
                    item.submission.submittedAt
                  ).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`}
              </small>
            </span>
          </div>

          {item.submission.note && (
            <p className="sas-text">
              Note: {item.submission.note}
            </p>
          )}
        </>
      )}

      {item.feedback && (
        <>
          <h4 className="sas-subhead">Instructor feedback</h4>
          <p className="sas-text">{item.feedback}</p>
        </>
      )}

      <div className="sas-form-actions">
        <button
          type="button"
          className="sas-btn sas-btn-outline"
          onClick={onClose}
        >
          Close
        </button>

        {canSubmit && (
          <button
            type="button"
            className="sas-btn"
            onClick={() => onSubmit(item)}
          >
            <Upload size={16} />
            {item.submission ? "Edit submission" : "Submit now"}
          </button>
        )}
      </div>
    </Modal>
  );
}

/* MAIN ASSIGNMENTS PAGE */

function Assignments() {
  const [items, setItems] = useState(initialAssignments);
  const [tab, setTab] = useState("All");
  const [course, setCourse] = useState("All");
  const [search, setSearch] = useState("");

  const [viewingId, setViewingId] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const courses = useMemo(
    () => [...new Set(items.map((a) => a.course))],
    [items]
  );

  const countFor = (t) =>
    t === "All"
      ? items.length
      : items.filter((a) => stateOf(a) === t).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();

    return items
      .filter(
        (a) =>
          (tab === "All" || stateOf(a) === tab) &&
          (course === "All" || a.course === course) &&
          (!q ||
            a.title.toLowerCase().includes(q) ||
            a.course.toLowerCase().includes(q))
      )
      .sort((a, b) => {
        const open = (x) => x.status === "Pending" ? 0 : 1;
        return (
          open(a) - open(b) ||
          a.dueDate.localeCompare(b.dueDate)
        );
      });
  }, [items, tab, course, search]);

  const viewing = viewingId
    ? items.find((a) => a.id === viewingId)
    : null;

  const submitting = submittingId
    ? items.find((a) => a.id === submittingId)
    : null;

  const tiles = [
    {
      Icon: Clock,
      title: "Pending",
      value: countFor("Pending"),
      note: "Waiting for you",
      tone: "amber",
    },
    {
      Icon: Upload,
      title: "Submitted",
      value: countFor("Submitted"),
      note: "Waiting for marks",
      tone: "blue",
    },
    {
      Icon: CircleCheck,
      title: "Graded",
      value: countFor("Graded"),
      note: "Marks received",
      tone: "green",
    },
    {
      Icon: TriangleAlert,
      title: "Overdue",
      value: countFor("Overdue"),
      note: "Submit as soon as you can",
      tone: "red",
    },
  ];

  const resetFilters = () => {
    setTab("All");
    setCourse("All");
    setSearch("");
  };

  const submit = (id, submission) => {
    const title = items.find((a) => a.id === id)?.title;

    setItems((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "Submitted", submission }
          : a
      )
    );

    setSubmittingId(null);
    setViewingId(null);
    setNotice(`“${title}” was submitted.`);
  };

  const openSubmit = (item) => {
    setViewingId(null);
    setSubmittingId(item.id);
  };

  return (
    <div className="sas-page">
      <div className="sas-container">
        <header className="sas-head">
          <div className="sas-title-row">
            <span className="sas-title-icon" aria-hidden="true">
              <ClipboardList size={30} strokeWidth={1.8} />
            </span>

            <div className="sas-title-text">
              <h1>Assignments</h1>
              <p>
                See what is due, submit your work and check your marks.
              </p>
            </div>
          </div>
        </header>

        {notice && (
          <div
            className="sas-notice sas-notice-success"
            role="status"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="sas-summary" aria-label="Assignment summary">
          {tiles.map(({ Icon, title, value, note, tone }) => (
            <div className="sas-tile" key={title}>
              <div className={`sas-tile-icon tone-${tone}`}>
                <Icon size={24} />
              </div>
              <div className="sas-tile-text">
                <p className="sas-tile-title">{title}</p>
                <h3>{value}</h3>
                <span className="sas-tile-note">{note}</span>
              </div>
            </div>
          ))}
        </section>

        <section
          className="sas-toolbar-card"
          aria-label="Search and filters"
        >
          <div className="sas-toolbar">
            <div
              className="sas-tabs"
              role="group"
              aria-label="Filter by status"
            >
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t}
                  <span>{countFor(t)}</span>
                </button>
              ))}
            </div>

            <label className="sas-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search assignments"
                aria-label="Search assignments"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <CourseDropdown
              courses={courses}
              value={course}
              onChange={setCourse}
            />

            <button
              type="button"
              className="sas-reset"
              onClick={resetFilters}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </section>

        {visible.length === 0 ? (
          <div className="sas-empty">
            No assignments match your filters.
          </div>
        ) : (
          <ul className="sas-list" aria-live="polite">
            {visible.map((a) => {
              const state = stateOf(a);

              return (
                <li
                  key={a.id}
                  className={`sas-item sas-item-${state.toLowerCase()}`}
                >
                  <div className="sas-item-main">
                    <div className="sas-item-top">
                      <h2>{a.title}</h2>
                      <Pill label={state} />
                    </div>

                    <p className="sas-course">{a.course}</p>
                    <p className="sas-desc">{a.description}</p>

                    <p className="sas-meta">
                      <span>
                        <CalendarDays size={15} aria-hidden="true" />
                        Due: {formatDate(a.dueDate)} · {dueText(a)}
                      </span>

                      <span>
                        <FileText size={15} aria-hidden="true" />
                        {a.grade !== null
                          ? `${a.grade} / ${a.maxMarks} marks`
                          : `${a.maxMarks} marks`}
                      </span>

                      {a.submission && (
                        <span>
                          <Paperclip size={15} aria-hidden="true" />
                          {a.submission.fileName}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="sas-item-actions">
                    <button
                      type="button"
                      className="sas-btn sas-btn-outline sas-btn-small"
                      onClick={() => setViewingId(a.id)}
                    >
                      <Eye size={15} />
                      View
                    </button>

                    {a.status !== "Graded" && (
                      <button
                        type="button"
                        className="sas-btn sas-btn-small"
                        onClick={() => openSubmit(a)}
                      >
                        <Upload size={15} />
                        {a.submission ? "Edit" : "Submit"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {viewing && (
        <DetailsModal
          item={viewing}
          onClose={() => setViewingId(null)}
          onSubmit={openSubmit}
        />
      )}

      {submitting && (
        <SubmitModal
          item={submitting}
          onSubmit={submit}
          onClose={() => setSubmittingId(null)}
        />
      )}
    </div>
  );
}

export default Assignments;