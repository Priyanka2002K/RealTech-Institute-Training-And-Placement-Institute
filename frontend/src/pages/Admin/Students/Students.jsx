import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleX,
  EllipsisVertical,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { saveStudentCredential } from "../../../services/authService";
import {
  COURSE_BATCHES,
  isoDaysAgo,
  loadList,
  logActivity,
  saveList,
  seedFees,
  seedStudents,
  useStoredList,
} from "../../../services/adminData";
import { useAdminSearch } from "../../../hooks/useAdminSearch";

import "./Students.css";

/* ---------------------------------------------------------
   DATA
   Students come from the shared data layer
   (services/adminData.js). Every number on the page is
   calculated from this list.
--------------------------------------------------------- */

const COURSES = Object.keys(COURSE_BATCHES);
const ALL_BATCHES = Object.values(COURSE_BATCHES).flat();

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const PAGE_SIZE = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_PATTERN = /^[\p{L}][\p{L} .'-]{1,59}$/u;
const AVATAR_TONES = ["tone-blue", "tone-green", "tone-red", "tone-purple", "tone-orange", "tone-teal"];

const COLUMNS = [
  { key: "id", label: "Student ID", sortable: true },
  { key: "profile", label: "Profile" },
  { key: "name", label: "Name", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "phone", label: "Phone" },
  { key: "course", label: "Course", sortable: true },
  { key: "batch", label: "Batch", sortable: true },
  { key: "joiningDate", label: "Joining Date", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "actions", label: "Actions" },
];

/* "|| ''" keeps old saved data (missing fields) from crashing the page */
const text = (v) => String(v ?? "");

const SORTERS = {
  id: (a, b) => text(a.id).localeCompare(text(b.id), undefined, { numeric: true }),
  name: (a, b) => text(a.name).localeCompare(text(b.name)),
  email: (a, b) => text(a.email).localeCompare(text(b.email)),
  course: (a, b) => text(a.course).localeCompare(text(b.course)),
  batch: (a, b) => text(a.batch).localeCompare(text(b.batch), undefined, { numeric: true }),
  joiningDate: (a, b) => text(a.joiningDate).localeCompare(text(b.joiningDate)),
  status: (a, b) => text(a.status).localeCompare(text(b.status)),
};

const initials = (name) =>
  text(name)
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const toneFor = (id) =>
  AVATAR_TONES[(parseInt(text(id).replace(/\D/g, ""), 10) || 0) % AVATAR_TONES.length];

const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    : "Not added";

const formatPhone = (digits) => `+91 ${digits}`;

/* Keep only the 10 digits, dropping spaces, dashes and a leading +91 */
const normalizePhone = (value) => {
  let digits = String(value).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return digits;
};

const percentOf = (part, whole) =>
  whole ? `${Math.round((part / whole) * 1000) / 10}%` : "0%";

const nextStudentId = (list) => {
  const highest = list.reduce(
    (max, s) => Math.max(max, parseInt(text(s.id).replace(/\D/g, ""), 10) || 0),
    0
  );
  return `STU${String(highest + 1).padStart(3, "0")}`;
};

const generateTemporaryPassword = () => {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "@#$!";

  const all = upper + lower + numbers + symbols;
  const random = new Uint32Array(12);
  window.crypto.getRandomValues(random);

  const password = [
    upper[random[0] % upper.length],
    lower[random[1] % lower.length],
    numbers[random[2] % numbers.length],
    symbols[random[3] % symbols.length],
  ];

  for (let i = 4; i < 12; i++) {
    password.push(all[random[i] % all.length]);
  }

  // Shuffle the password characters
  for (let i = password.length - 1; i > 0; i--) {
    const j = random[i % 12] % (i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join("");
};

/* One place for the rules, used by the form and by the CSV import */
const validateStudent = (data, list, ignoreId) => {
  if (!NAME_PATTERN.test(data.name.trim()))
    return "Enter a valid name (letters only, 2 to 60 characters).";
  if (!EMAIL_PATTERN.test(data.email.trim())) return "Enter a valid email address.";
  if (normalizePhone(data.phone).length !== 10) return "Enter a 10-digit phone number.";
  if (!data.joiningDate) return "Choose a joining date.";
  const taken = list.some(
    (s) =>
      s.id !== ignoreId &&
      text(s.email).toLowerCase() === data.email.trim().toLowerCase()
  );
  if (taken) return "A student with this email already exists.";
  return "";
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  course: COURSES[0],
  batch: COURSE_BATCHES[COURSES[0]][0],
  joiningDate: isoDaysAgo(0),
  status: "Active",
};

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

/* Custom dropdown so the list follows the orange theme
   (a native <select> list is drawn by the browser, in blue).
   Same behaviour as the Attendance and Fees dropdowns. */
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
    <div className="st-dropdown" ref={wrapRef}>
      <button
        type="button"
        className="st-dropdown-btn"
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
        <ul className="st-dropdown-menu" id={`${id}-list`} role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`st-dropdown-option ${i === active ? "is-active" : ""} ${o.value === value ? "is-selected" : ""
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

function Avatar({ student, large }) {
  return (
    <span
      className={`st-avatar ${toneFor(student.id)} ${large ? "st-avatar-lg" : ""}`}
      aria-hidden="true"
    >
      {initials(student.name)}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`st-status st-status-${text(status).toLowerCase()}`}>
      {status}
    </span>
  );
}

function SummaryTiles({ list }) {
  const total = list.length;
  const active = list.filter((s) => s.status === "Active").length;
  const inactive = total - active;
  const courses = new Set(list.map((s) => s.course)).size;
  const monthKey = isoDaysAgo(0).slice(0, 7);
  const joinedThisMonth = list.filter(
    (s) => text(s.joiningDate).slice(0, 7) === monthKey
  ).length;

  const tiles = [
    {
      Icon: Users,
      title: "Total Students",
      value: total,
      note: `+${joinedThisMonth} this month`,
      trend: true,
    },
    {
      Icon: GraduationCap,
      title: "Active Students",
      value: active,
      note: `${percentOf(active, total)} of total`,
      tone: "green",
    },
    {
      Icon: CircleX,
      title: "Inactive Students",
      value: inactive,
      note: `${percentOf(inactive, total)} of total`,
      tone: "red",
    },
    {
      Icon: BookOpen,
      title: "Courses",
      value: courses,
      note: "Courses with students",
      tone: "purple",
    },
  ];

  return (
    <section className="st-summary" aria-label="Student summary">
      {tiles.map(({ Icon, title, value, note, tone, trend }) => (
        <div className="st-tile" key={title}>
          <div className={`st-tile-icon ${tone ? `tone-${tone}` : ""}`}>
            <Icon size={24} />
          </div>
          <div className="st-tile-text">
            <p className="st-tile-title">{title}</p>
            <h3>{value}</h3>
            <span className={`st-tile-note ${trend ? "st-trend" : ""}`}>
              {trend && <TrendingUp size={14} aria-hidden="true" />}
              {note}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}

/* outsideClose={false} is used by the form, so a stray click outside
   the box does not throw away what the admin has typed. */
function Modal({ title, onClose, children, outsideClose = true }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="st-modal-overlay" onClick={outsideClose ? onClose : undefined}>
      <div
        className="st-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="st-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="st-modal-close"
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

function StudentDetails({ item, onClose }) {
  return (
    <Modal title={item.name} onClose={onClose}>
      <div className="st-details-head">
        <Avatar student={item} large />
        <div>
          <strong>{item.name}</strong>
          <span>{item.id}</span>
        </div>
      </div>
      <dl className="st-details">
        <div><dt>Email</dt><dd>{item.email}</dd></div>
        <div><dt>Phone</dt><dd>{formatPhone(item.phone)}</dd></div>
        <div><dt>Course</dt><dd>{item.course}</dd></div>
        <div><dt>Batch</dt><dd>{item.batch}</dd></div>
        <div><dt>Joining date</dt><dd>{formatDate(item.joiningDate)}</dd></div>
        <div><dt>Status</dt><dd><StatusBadge status={item.status} /></dd></div>
      </dl>
    </Modal>
  );
}

function StudentForm({ initial, list, onSave, onClose }) {
  const isEdit = Boolean(initial);

const [form, setForm] = useState(() =>
  initial
    ? initial
    : {
        ...EMPTY_FORM,
        userId: nextStudentId(list),
        temporaryPassword: generateTemporaryPassword(),
      }
);

const [showPassword, setShowPassword] = useState(true);
const [error, setError] = useState("");
  const change = (e) => {
    const { name, value } = e.target;
    setError("");
    /* picking a course also picks that course's first batch */
    if (name === "course") {
      setForm({ ...form, course: value, batch: COURSE_BATCHES[value][0] });
      return;
    }
    setForm({ ...form, [name]: value });
  };

  const submit = (e) => {
    e.preventDefault();
    const problem = validateStudent(form, list, initial?.id);
    if (problem) {
      setError(problem);
      return;
    }
    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: normalizePhone(form.phone),
    });
  };

  return (
    <Modal title={isEdit ? "Edit student" : "Add student"} onClose={onClose} outsideClose={false}>
      <form className="st-form" onSubmit={submit} noValidate>
        <label>
          Full name
          <input name="name" value={form.name} onChange={change} maxLength={60} placeholder="e.g. Rahul Sharma" autoFocus />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} placeholder="name@example.com" />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" value={form.phone} onChange={change} placeholder="10-digit mobile number" />
        </label>
        <div className="st-form-row">
          <label>
            Course
            <select name="course" value={form.course} onChange={change}>
              {COURSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Batch
            <select name="batch" value={form.batch} onChange={change}>
              {COURSE_BATCHES[form.course].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="st-form-row">
          <label>
            Joining date
            <input name="joiningDate" type="date" value={form.joiningDate} onChange={change} />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={change}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>

        {!isEdit && (
  <div className="st-account-section">
    <div className="st-account-heading">
      <h4>Login Account Details</h4>
      <p>Credentials generated for the student's first login.</p>
    </div>

    <div className="st-form-row">
      <label>
        Student User ID
        <input value={form.userId} readOnly />
      </label>

      <label>
        Temporary Password
        <div className="st-password-field">
          <input
            type={showPassword ? "text" : "password"}
            value={form.temporaryPassword}
            readOnly
          />

          <button
            type="button"
            className="st-password-generate"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                temporaryPassword: generateTemporaryPassword(),
              }))
            }
          >
            <RotateCcw size={15} />
            Generate
          </button>
        </div>
      </label>
    </div>

    <label className="st-password-visibility">
      <input
        type="checkbox"
        checked={showPassword}
        onChange={(e) => setShowPassword(e.target.checked)}
      />
      Show temporary password
    </label>
  </div>
)}


        {error && <p className="st-form-error" role="alert">{error}</p>}

        <div className="st-form-actions">
          <button type="button" className="st-btn st-btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="st-btn">
            {isEdit ? "Save changes" : "Add student"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Students() {
  const [students, setStudents] = useStoredList("students", seedStudents);

  /* the navbar search box and this page's search box share the URL (?q=) */
  const [search, setSearch] = useAdminSearch();

  const [course, setCourse] = useState("All");
  const [batch, setBatch] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState({ key: null, dir: "asc" });
  const [page, setPage] = useState(1);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // student object, or "new"
  const [menu, setMenu] = useState(null); // { id, style }
  const [notice, setNotice] = useState(null); // { type, text }

  const importRef = useRef(null);

  /* a new search always starts on the first page */
  useEffect(() => setPage(1), [search]);

  /* close the row menu on outside click, scroll, resize or Escape */
  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    const onKey = (e) => e.key === "Escape" && setMenu(null);
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const phoneQuery = normalizePhone(q);
    const filtered = students.filter(
      (s) =>
        (course === "All" || s.course === course) &&
        (batch === "All" || s.batch === batch) &&
        (status === "All" || s.status === status) &&
        (!q ||
          text(s.name).toLowerCase().includes(q) ||
          text(s.id).toLowerCase().includes(q) ||
          text(s.email).toLowerCase().includes(q) ||
          text(s.course).toLowerCase().includes(q) ||
          text(s.batch).toLowerCase().includes(q) ||
          (phoneQuery !== "" && text(s.phone).includes(phoneQuery)))
    );
    if (!sort.key) return filtered;
    const sorted = [...filtered].sort(SORTERS[sort.key]);
    return sort.dir === "desc" ? sorted.reverse() : sorted;
  }, [students, search, course, batch, status, sort]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);

  /* Click once = ascending, again = descending, third click = original order */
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
    setSearch("");
    setCourse("All");
    setBatch("All");
    setStatus("All");
    setSort({ key: null, dir: "asc" });
    setPage(1);
  };


const saveStudent = (data) => {
  // EDIT EXISTING STUDENT
  if (editing && editing !== "new") {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === editing.id ? { ...s, ...data } : s
      )
    );

    setNotice({
      type: "success",
      text: `${data.name} was updated.`,
    });

    setEditing(null);
    return;
  }

  // CREATE NEW STUDENT
  const {
    userId,
    temporaryPassword,
    ...studentData
  } = data;

  const newStudent = {
    ...studentData,
    id: userId,
    mustChangePassword: true,
  };

  try {
    // STEP 1: Save student login credentials
    saveStudentCredential(newStudent, temporaryPassword);

    // STEP 2: Save student profile
    setStudents((prev) => [newStudent, ...prev]);

    // STEP 3: Record admin activity
    logActivity({
      type: "student",
      title: "New student added",
      sub: `${studentData.name} – ${studentData.batch}`,
    });

    // STEP 4: Reset filters
    resetFilters();

    // STEP 5: Show generated credentials
    setNotice({
      type: "success",
      text: `${studentData.name} added successfully. User ID: ${userId}. Temporary Password: ${temporaryPassword}`,
    });

    setEditing(null);

  } catch (error) {
    console.error("Student account creation failed:", error);

    setNotice({
      type: "error",
      text: error.message || "Unable to create student account.",
    });
  }
};


  const toggleStatus = (id) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
          : s
      )
    );
    setMenu(null);
  };

  const deleteStudent = (item) => {
    setMenu(null);
    if (
      window.confirm(
        `Delete ${item.name}? Their fee record will be removed too. This cannot be undone.`
      )
    ) {
      setStudents((prev) => prev.filter((s) => s.id !== item.id));
      /* remove the matching fee record, otherwise a new student that
         gets the same ID would inherit this student's payments */
      saveList(
        "fees",
        loadList("fees", seedFees).filter((r) => r.id !== item.id)
      );
      logActivity({ type: "student", title: "Student removed", sub: `${item.name} – ${item.batch}` });
      setNotice({ type: "success", text: `${item.name} was deleted.` });
    }
  };

  /* Open the row menu next to its button. It is fixed-position so the
     table's horizontal scroll never clips it, and it flips upward near
     the bottom of the screen. */
  const openMenu = (e, id) => {
    e.stopPropagation();
    if (menu?.id === id) {
      setMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const right = window.innerWidth - rect.right;
    const style =
      rect.bottom + 110 > window.innerHeight
        ? { bottom: window.innerHeight - rect.top + 6, right }
        : { top: rect.bottom + 6, right };
    setMenu({ id, style });
  };

  /* CSV columns: name, email, phone, course, batch, joining date, status
     A row is skipped when the course or batch is not one of the known
     ones (it used to fall back silently to the first course). */
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!/\.csv$/i.test(file.name)) {
      setNotice({ type: "error", text: "Choose a .csv file to import." });
      return;
    }

    const lines = (await file.text())
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length && /email/i.test(lines[0])) lines.shift(); // header row

    let working = students;
    const added = [];
    let skipped = 0;

    lines.forEach((line) => {
      const [name = "", email = "", phone = "", c = "", b = "", date = "", st = ""] =
        line.split(",").map((cell) => cell.trim());

      const matchedCourse = COURSES.find((x) => x.toLowerCase() === c.toLowerCase());
      if (!matchedCourse) {
        skipped += 1;
        return;
      }
      const batches = COURSE_BATCHES[matchedCourse];
      const matchedBatch = b
        ? batches.find((x) => x.toLowerCase() === b.toLowerCase())
        : batches[0];
      if (!matchedBatch) {
        skipped += 1;
        return;
      }

      const row = {
        name,
        email,
        phone: normalizePhone(phone),
        course: matchedCourse,
        batch: matchedBatch,
        joiningDate:
          /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))
            ? date
            : isoDaysAgo(0),
        status: /^inactive$/i.test(st) ? "Inactive" : "Active",
      };

      if (validateStudent(row, working)) {
        skipped += 1;
        return;
      }
      const student = { ...row, id: nextStudentId(working) };
      working = [student, ...working];
      added.push(student);
    });

    if (added.length) {
      setStudents(working);
      logActivity({
        type: "student",
        title: "Students imported",
        sub: `${added.length} ${added.length === 1 ? "student" : "students"} from ${file.name}`,
      });
      resetFilters();
    }
    setNotice({
      type: added.length ? "success" : "error",
      text: added.length
? `Imported ${added.length} ${added.length === 1 ? "student" : "students"}${skipped ? `. Skipped ${skipped} rows (invalid, duplicate, or unknown course or batch)` : ""}.`
: "No students were imported. Check the file format, course and batch names, and try again.",    });
  };

  const menuStudent = menu ? students.find((s) => s.id === menu.id) : null;
  const showingFrom = visible.length === 0 ? 0 : start + 1;
  const showingTo = Math.min(start + PAGE_SIZE, visible.length);

  const courseOptions = [
    { value: "All", label: "All Courses" },
    ...COURSES.map((c) => ({ value: c, label: c })),
  ];
  const batchOptions = [
    { value: "All", label: "All Batches" },
    ...(course === "All" ? ALL_BATCHES : COURSE_BATCHES[course]).map((b) => ({ value: b, label: b })),
  ];
  const statusOptions = [
    { value: "All", label: "All Status" },
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  return (
    <div className="students-page">
      <div className="students-container">
        {/* Header */}
        <header className="st-page-header">
          <div className="st-title-row">
            <span className="st-title-icon" aria-hidden="true">
              <Users size={30} strokeWidth={1.8} />
            </span>
            <div className="st-title-text">
              <h1>Students</h1>
              <p>Manage student records, add new students and view detailed information.</p>
            </div>
          </div>

          <div className="st-header-actions">
            <button
              type="button"
              className="st-btn st-btn-outline st-btn-dark"
              onClick={() => importRef.current?.click()}
              title="Import a CSV with: name, email, phone, course, batch, joining date, status"
            >
              <Upload size={17} />
              Import
            </button>
            <button type="button" className="st-btn" onClick={() => setEditing("new")}>
              <Plus size={18} />
              Add Student
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={handleImport}
            />
          </div>
        </header>

        {notice && (
          <div className={`st-notice st-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Search and filters */}
        <section className="st-toolbar" aria-label="Search and filters">
          <label className="st-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by name, student ID, email or phone"
              aria-label="Search students"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <Dropdown
            label="Filter by course"
            value={course}
            options={courseOptions}
            onChange={(v) => {
              setCourse(v);
              setBatch("All");
              setPage(1);
            }}
          />

          <Dropdown
            label="Filter by batch"
            value={batch}
            options={batchOptions}
            onChange={(v) => {
              setBatch(v);
              setPage(1);
            }}
          />

          <Dropdown
            label="Filter by status"
            value={status}
            options={statusOptions}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />

          <button type="button" className="st-reset" onClick={resetFilters}>
            <RotateCcw size={15} />
            Reset
          </button>
        </section>

        <SummaryTiles list={students} />

        {/* Table */}
        <section className="st-card" aria-label="All students">
          <div className="st-table-wrapper">
            <table className="st-table">
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th key={col.key} scope="col" aria-sort={ariaSort(col)}>
                      {col.sortable ? (
                        <button
                          type="button"
                          className="st-sort"
                          onClick={() => toggleSort(col.key)}
                        >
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
                  <tr className="st-empty-row">
                    <td colSpan={COLUMNS.length}>
                      {search.trim()
                        ? `No students match “${search.trim()}”.`
                        : "No students match your filters."}
                    </td>
                  </tr>
                )}

                {rows.map((s) => (
                  <tr key={s.id}>
                    <td data-label="Student ID">
                      <span className="st-id">{s.id}</span>
                    </td>
                    <td data-label="Profile">
                      <Avatar student={s} />
                    </td>
                    <td data-label="Name">
                      <span className="st-name">{s.name}</span>
                    </td>
                    <td data-label="Email">
                      <a className="st-email" href={`mailto:${s.email}`}>
                        {s.email}
                      </a>
                    </td>
                    <td data-label="Phone">{formatPhone(s.phone)}</td>
                    <td data-label="Course">{s.course}</td>
                    <td data-label="Batch">{s.batch}</td>
                    <td data-label="Joining Date">{formatDate(s.joiningDate)}</td>
                    <td data-label="Status">
                      <StatusBadge status={s.status} />
                    </td>
                    <td data-label="Actions">
                      <div className="st-actions">
                        <button
                          type="button"
                          className="st-icon-btn"
                          aria-label={`View ${s.name}`}
                          title="View"
                          onClick={() => setViewing(s)}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          className="st-icon-btn"
                          aria-label={`Edit ${s.name}`}
                          title="Edit"
                          onClick={() => setEditing(s)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="st-icon-btn"
                          aria-label={`More actions for ${s.name}`}
                          aria-haspopup="menu"
                          aria-expanded={menu?.id === s.id}
                          title="More"
                          onClick={(e) => openMenu(e, s.id)}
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
        </section>

        {/* Footer */}
        <div className="st-footer">
          <p aria-live="polite">
            Showing {showingFrom} to {showingTo} of {visible.length} students
          </p>

          <div className="st-pagination">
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
      </div>

      {menuStudent && (
        <div
          className="st-menu"
          role="menu"
          style={menu.style}
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" role="menuitem" onClick={() => toggleStatus(menuStudent.id)}>
            {menuStudent.status === "Active" ? "Mark as inactive" : "Mark as active"}
          </button>
          <button
            type="button"
            role="menuitem"
            className="st-menu-danger"
            onClick={() => deleteStudent(menuStudent)}
          >
            Delete student
          </button>
        </div>
      )}

      {viewing && <StudentDetails item={viewing} onClose={() => setViewing(null)} />}

      {editing && (
        <StudentForm
          initial={editing === "new" ? null : editing}
          list={students}
          onSave={saveStudent}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Students;