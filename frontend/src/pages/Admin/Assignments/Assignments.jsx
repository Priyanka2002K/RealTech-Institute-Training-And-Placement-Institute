import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import Dropdown from "../../../components/Common/Dropdown";
import {
  dayOffset,
  logActivity,
  makeEntries,
  seedAssignments,
  useStoredList,
} from "../../../services/adminData";
import {
  buildSubmissionPdf,
  submissionFileName,
} from "../../../services/pdfService";

import "./Assignments.css";

/* ---------------------------------------------------------
   DATA
   Assignments come from the shared data layer
   (services/adminData.js). Each assignment keeps one entry
   per student, so every count on the page is calculated from
   these lists.
--------------------------------------------------------- */

const COURSES = ["Python", "Web Development", "Java", "DBMS", "AI & ML"];
const BATCHES = ["Batch 01", "Batch 02", "Batch 03"];

const COURSE_OPTIONS = COURSES.map((c) => ({ value: c, label: c }));
const BATCH_OPTIONS = BATCHES.map((b) => ({ value: b, label: b }));
const FILTER_COURSE_OPTIONS = [{ value: "All", label: "All courses" }, ...COURSE_OPTIONS];
const STATUS_OPTIONS = [
  { value: "Active", label: "Active (visible to students)" },
  { value: "Draft", label: "Draft (hidden)" },
  { value: "Closed", label: "Closed (no new submissions)" },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const PAGE_SIZE = 6;
const STATUS_FILTERS = ["All", "Active", "Draft", "Closed"];
const PILL = { Active: "good", Draft: "warn", Closed: "mute", Submitted: "info", Reviewed: "good", Pending: "warn" };

const EMPTY_FORM = {
  title: "",
  course: COURSES[0],
  batch: BATCHES[0],
  dueDate: dayOffset(7),
  maxMarks: 20,
  description: "",
  status: "Active",
};

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const counts = (a) => {
  const total = a.entries.length;
  const reviewed = a.entries.filter((e) => e.status === "Reviewed").length;
  const submitted = a.entries.filter((e) => e.status !== "Pending").length;
  return { total, reviewed, submitted, toReview: submitted - reviewed };
};

const nextId = (list) => {
  const highest = list.reduce(
    (max, a) => Math.max(max, parseInt(a.id.replace(/\D/g, ""), 10) || 0),
    0
  );
  return `AS${String(highest + 1).padStart(3, "0")}`;
};

const daysLeft = (iso) => {
  const today = new Date(`${dayOffset(0)}T00:00:00`);
  return Math.round((new Date(`${iso}T00:00:00`) - today) / 86400000);
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function Pill({ label }) {
  return <span className={`asg-pill asg-pill-${PILL[label] || "mute"}`}>{label}</span>;
}

function Modal({ title, onClose, children, wide, className = "", noEsc }) {
  useEffect(() => {
    if (noEsc) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, noEsc]);

  return (
    <div className="asg-modal-overlay" onClick={onClose}>
      <div
        className={`asg-modal ${wide ? "asg-modal-wide" : ""} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="asg-modal-header">
          <h3>{title}</h3>
          <button type="button" className="asg-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SummaryTiles({ list }) {
  const active = list.filter((a) => a.status === "Active").length;
  const toReview = list.reduce((sum, a) => sum + counts(a).toReview, 0);
  const dueSoon = list.filter(
    (a) => a.status === "Active" && daysLeft(a.dueDate) >= 0 && daysLeft(a.dueDate) <= 3
  ).length;

  const tiles = [
    { Icon: ClipboardList, title: "Total Assignments", value: list.length, note: "All batches" },
    { Icon: CircleCheck, title: "Active", value: active, note: "Open for submission", tone: "green" },
    { Icon: FileText, title: "To Review", value: toReview, note: "Submitted, not reviewed", tone: "blue" },
    { Icon: Clock, title: "Due Soon", value: dueSoon, note: "Within 3 days", tone: "amber" },
  ];

  return (
    <section className="asg-summary" aria-label="Assignment summary">
      {tiles.map(({ Icon, title, value, note, tone }) => (
        <div className="asg-tile" key={title}>
          <div className={`asg-tile-icon ${tone ? `tone-${tone}` : ""}`}>
            <Icon size={24} />
          </div>
          <div className="asg-tile-text">
            <p className="asg-tile-title">{title}</p>
            <h3>{value}</h3>
            <span className="asg-tile-note">{note}</span>
          </div>
        </div>
      ))}
    </section>
  );
}

/* Shows the submitted PDF of one student for one assignment.
   If the backend provides entry.fileUrl that file is used; otherwise a PDF
   is built from the submission record. */
function PdfViewer({ item, entry, onClose }) {
  const [url, setUrl] = useState(null);
  const fileName = entry.fileName || submissionFileName(item, entry);

  useEffect(() => {
    if (entry.fileUrl) {
      setUrl(entry.fileUrl);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(buildSubmissionPdf({ assignment: item, entry }));
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [item, entry]);

  return (
    <Modal title={`${entry.name}: ${item.title}`} onClose={onClose} className="asg-modal-pdf">
      {url ? (
        <iframe className="asg-pdf-frame" src={url} title={`Submission by ${entry.name} for ${item.title}`} />
      ) : (
        <p className="asg-pdf-note">Preparing the PDF…</p>
      )}
      <p className="asg-pdf-note">
        {fileName} &middot; submitted {entry.submittedOn ? formatDate(entry.submittedOn) : "on an unknown date"}
      </p>
      <div className="asg-form-actions">
        {url && (
          <>
            <a className="asg-btn asg-btn-outline" href={url} target="_blank" rel="noreferrer">
              <Eye size={15} /> Open in new tab
            </a>
            <a className="asg-btn asg-btn-outline" href={url} download={fileName}>
              <Download size={15} /> Download
            </a>
          </>
        )}
        <button type="button" className="asg-btn" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

function SubmissionsModal({ item, highlight, onClose, onReview, onEdit, onPdf, noEsc }) {
  const c = counts(item);
  return (
    <Modal title={item.title} onClose={onClose} wide noEsc={noEsc}>
      <dl className="asg-details">
        <div><dt>Course</dt><dd>{item.course} &middot; {item.batch}</dd></div>
        <div><dt>Due date</dt><dd>{formatDate(item.dueDate)}</dd></div>
        <div><dt>Maximum marks</dt><dd>{item.maxMarks}</dd></div>
        <div><dt>Status</dt><dd><Pill label={item.status} /></dd></div>
      </dl>
      <p className="asg-desc">{item.description}</p>

      <h4 className="asg-subhead">
        Submissions ({c.submitted} of {c.total}) &middot; {c.reviewed} reviewed
      </h4>
      <ul className="asg-entries">
        {item.entries.map((e) => (
          <li key={e.name} className={e.name === highlight ? "is-focus" : ""}>
            <span>
              <span className="asg-main">{e.name}</span>
              {e.submittedOn && <span className="asg-sub">Submitted {formatDate(e.submittedOn)}</span>}
            </span>
            <Pill label={e.status} />
            {e.status !== "Pending" ? (
              <span className="asg-entry-actions">
                <button type="button" className="asg-btn asg-btn-outline asg-btn-small" onClick={() => onPdf(item.id, e.name)}>
                  <FileText size={14} /> View PDF
                </button>
                {e.status === "Submitted" && (
                  <button type="button" className="asg-btn asg-btn-small" onClick={() => onReview(item.id, e.name)}>
                    <Check size={14} /> Mark reviewed
                  </button>
                )}
              </span>
            ) : (
              <span className="asg-entries-gap" />
            )}
          </li>
        ))}
      </ul>

      <div className="asg-form-actions">
        <button type="button" className="asg-btn asg-btn-outline" onClick={onEdit}>
          <Pencil size={15} /> Edit assignment
        </button>
        <button type="button" className="asg-btn" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

function AssignmentForm({ initial, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [error, setError] = useState("");

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };
  const change = (e) => setField(e.target.name, e.target.value);

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Enter the assignment title.");
    if (!form.dueDate) return setError("Choose a due date.");
    if (!(Number(form.maxMarks) > 0)) return setError("Maximum marks must be greater than zero.");
    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      maxMarks: Number(form.maxMarks),
    });
  };

  return (
    <Modal title={isEdit ? "Edit assignment" : "Create assignment"} onClose={onClose}>
      <form className="asg-form" onSubmit={submit} noValidate>
        <label>
          Title
          <input name="title" value={form.title} onChange={change} placeholder="e.g. JavaScript Quiz App" autoFocus />
        </label>
        <div className="asg-form-row">
          <label>
            Course
            <Dropdown label="Course" value={form.course} options={COURSE_OPTIONS} onChange={(v) => setField("course", v)} />
          </label>
          <label>
            Batch
            <Dropdown label="Batch" value={form.batch} options={BATCH_OPTIONS} onChange={(v) => setField("batch", v)} />
          </label>
        </div>
        <div className="asg-form-row">
          <label>
            Due date
            <input name="dueDate" type="date" value={form.dueDate} onChange={change} />
          </label>
          <label>
            Maximum marks
            <input name="maxMarks" type="number" min="1" value={form.maxMarks} onChange={change} />
          </label>
        </div>
        <label>
          Instructions
          <textarea name="description" value={form.description} onChange={change} placeholder="Tell students what to submit" />
        </label>
        <label>
          Status
          <Dropdown label="Status" value={form.status} options={STATUS_OPTIONS} onChange={(v) => setField("status", v)} />
        </label>

        {error && <p className="asg-form-error" role="alert">{error}</p>}

        <div className="asg-form-actions">
          <button type="button" className="asg-btn asg-btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="asg-btn">{isEdit ? "Save changes" : "Create assignment"}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Assignments() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useStoredList("assignments", seedAssignments);
  const [status, setStatus] = useState("All");
  const [course, setCourse] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [viewingId, setViewingId] = useState(null);
  const [pdf, setPdf] = useState(null); // { id, name }
  const [editing, setEditing] = useState(null); // assignment, or "new"
  const [notice, setNotice] = useState(null);

  /* The dashboard opens this page with ?id=AS001&student=Rahul%20Sharma&view=pdf */
  const focusId = params.get("id");
  const focusStudent = params.get("student");
  const focusView = params.get("view");
  const focus = focusId ? items.find((a) => a.id === focusId) : null;

  /* when the link names an assignment: open it, and open the student's PDF */
  useEffect(() => {
    if (!focusId) return;
    const target = items.find((a) => a.id === focusId);
    if (!target) {
      setNotice({ type: "error", text: `Assignment ${focusId} was not found. Showing all assignments.` });
      return;
    }
    setViewingId(target.id);
    if (focusView === "pdf" && focusStudent) {
      const entry = target.entries.find((e) => e.name === focusStudent);
      if (entry && entry.status !== "Pending") setPdf({ id: target.id, name: entry.name });
      else setNotice({ type: "error", text: `${focusStudent} has not submitted ${target.title} yet.` });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, focusStudent, focusView]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter(
        (a) =>
          (!focus || a.id === focus.id) &&
          (status === "All" || a.status === status) &&
          (course === "All" || a.course === course) &&
          (!q || a.title.toLowerCase().includes(q) || a.batch.toLowerCase().includes(q) || a.id.toLowerCase().includes(q))
      )
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }, [items, focus, status, course, search]);

  const countFor = (f) =>
    f === "All" ? items.length : items.filter((a) => a.status === f).length;

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const showingFrom = visible.length === 0 ? 0 : start + 1;
  const showingTo = Math.min(start + PAGE_SIZE, visible.length);

  const viewing = viewingId ? items.find((a) => a.id === viewingId) : null;
  const pdfItem = pdf ? items.find((a) => a.id === pdf.id) : null;
  const pdfEntry = pdfItem ? pdfItem.entries.find((e) => e.name === pdf.name) : null;

  const resetFilters = () => {
    setStatus("All");
    setCourse("All");
    setSearch("");
    setPage(1);
  };

  /* back to the complete list */
  const showAll = () => {
    setParams({}, { replace: true });
    setViewingId(null);
    setPdf(null);
    resetFilters();
  };

  const openPdf = (id, name) => setPdf({ id, name });

  const closePdf = () => {
    setPdf(null);
    if (params.get("view")) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("view");
          return next;
        },
        { replace: true }
      );
    }
  };

  const saveAssignment = (data) => {
    if (editing && editing !== "new") {
      setItems((prev) => prev.map((a) => (a.id === editing.id ? { ...a, ...data } : a)));
      setNotice({ type: "success", text: `${data.title} was updated.` });
    } else {
      setItems((prev) => [{ ...data, id: nextId(prev), entries: makeEntries("") }, ...prev]);
      logActivity({ type: "assignment", title: "Assignment created", sub: `${data.title} – ${data.course}` });
      resetFilters();
      setNotice({ type: "success", text: `${data.title} was created.` });
    }
    setEditing(null);
  };

  const reviewEntry = (id, name) => {
    const title = items.find((a) => a.id === id)?.title;
    setItems((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, entries: a.entries.map((e) => (e.name === name ? { ...e, status: "Reviewed" } : e)) }
          : a
      )
    );
    logActivity({ type: "assignment", title: "Submission reviewed", sub: `${name} – ${title}` });
  };

  const remove = (item) => {
    if (window.confirm(`Delete “${item.title}”? This cannot be undone.`)) {
      setItems((prev) => prev.filter((a) => a.id !== item.id));
      if (focusId === item.id) setParams({}, { replace: true });
      setNotice({ type: "success", text: `${item.title} was deleted.` });
    }
  };

  const openEditFromView = () => {
    setEditing(viewing);
    setViewingId(null);
  };

  return (
    <div className="asg-page">
      <div className="asg-container">
        <header className="asg-head">
          <div className="asg-title-row">
            <span className="asg-title-icon" aria-hidden="true">
              <ClipboardList size={30} strokeWidth={1.8} />
            </span>
            <div className="asg-title-text">
              <h1>Assignments</h1>
              <p>Create assignments, track submissions and review student work.</p>
            </div>
          </div>

          <div className="asg-actions">
            <button
              type="button"
              className="asg-btn asg-btn-outline asg-btn-dark"
              onClick={() => navigate("/admin/notifications")}
            >
              <Bell size={17} />
              Send Reminder
            </button>
            <button type="button" className="asg-btn" onClick={() => setEditing("new")}>
              <Plus size={18} />
              Create Assignment
            </button>
          </div>
        </header>

        {notice && (
          <div className={`asg-notice asg-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        {focus && (
          <div className="asg-focus" role="status">
            <span>
              Showing only <strong>{focus.title}</strong> ({focus.id})
              {focusStudent ? ` · submission by ${focusStudent}` : ""}
            </span>
            <button type="button" className="asg-btn asg-btn-outline asg-btn-small" onClick={showAll}>
              <ArrowLeft size={14} />
              Show all assignments
            </button>
          </div>
        )}

        <SummaryTiles list={items} />

        <section className="asg-card asg-card-table" aria-label="All assignments">
          <div className="asg-toolbar">
            <div className="asg-tabs" role="group" aria-label="Filter by status">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={status === f}
                  onClick={() => {
                    setStatus(f);
                    setPage(1);
                  }}
                >
                  {f}
                  <span>{countFor(f)}</span>
                </button>
              ))}
            </div>

            <label className="asg-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search by title, batch or ID"
                aria-label="Search assignments"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            <Dropdown
              className="common-dropdown--filter"
              label="Filter by course"
              value={course}
              options={FILTER_COURSE_OPTIONS}
              onChange={(v) => {
                setCourse(v);
                setPage(1);
              }}
            />

            <button type="button" className="asg-reset" onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="asg-table-wrapper">
            <table className="asg-table">
              <thead>
                <tr>
                  <th scope="col">Assignment</th>
                  <th scope="col">Course / Batch</th>
                  <th scope="col">Due Date</th>
                  <th scope="col">Submissions</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr className="asg-empty-row">
                    <td colSpan={6}>
                      {search.trim() ? `No assignments match “${search.trim()}”.` : "No assignments match your filters."}
                    </td>
                  </tr>
                )}

                {rows.map((a) => {
                  const c = counts(a);
                  const pct = c.total ? Math.round((c.submitted / c.total) * 100) : 0;
                  const left = daysLeft(a.dueDate);
                  return (
                    <tr key={a.id}>
                      <td data-label="Assignment">
                        <span className="asg-title-cell">
                          <strong>{a.title}</strong>
                          <small>{a.id} &middot; {a.maxMarks} marks</small>
                        </span>
                      </td>
                      <td data-label="Course / Batch">
                        <span className="asg-main">{a.course}</span>
                        <span className="asg-sub">{a.batch}</span>
                      </td>
                      <td data-label="Due Date">
                        <span className="asg-main">{formatDate(a.dueDate)}</span>
                        <span className="asg-sub">
                          {a.status === "Closed" ? "Closed" : left < 0 ? `${-left} days overdue` : left === 0 ? "Due today" : `${left} days left`}
                        </span>
                      </td>
                      <td data-label="Submissions">
                        <div className="asg-progress">
                          <span className="asg-main">{c.submitted} / {c.total}</span>
                          <div className="asg-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${a.title} submissions`}>
                            <div className="asg-bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td data-label="Status"><Pill label={a.status} /></td>
                      <td data-label="Actions">
                        <div className="asg-row-actions">
                          <button type="button" className="asg-icon-btn" aria-label={`View submissions for ${a.title}`} title="View submissions" onClick={() => setViewingId(a.id)}>
                            <Eye size={17} />
                          </button>
                          <button type="button" className="asg-icon-btn" aria-label={`Edit ${a.title}`} title="Edit" onClick={() => setEditing(a)}>
                            <Pencil size={16} />
                          </button>
                          <button type="button" className="asg-icon-btn is-danger" aria-label={`Delete ${a.title}`} title="Delete" onClick={() => remove(a)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="asg-footer">
            <p aria-live="polite">
              Showing {showingFrom} to {showingTo} of {visible.length} assignments
            </p>
            <div className="asg-pagination">
              <button type="button" aria-label="Previous page" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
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
              <button type="button" aria-label="Next page" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {viewing && (
        <SubmissionsModal
          item={viewing}
          highlight={focusId === viewing.id ? focusStudent : null}
          onClose={() => setViewingId(null)}
          onReview={reviewEntry}
          onEdit={openEditFromView}
          onPdf={openPdf}
          noEsc={Boolean(pdf)}
        />
      )}

      {pdfItem && pdfEntry && <PdfViewer item={pdfItem} entry={pdfEntry} onClose={closePdf} />}

      {editing && (
        <AssignmentForm
          initial={editing === "new" ? null : editing}
          onSave={saveAssignment}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Assignments;