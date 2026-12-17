import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  IndianRupee,
  Layers,
  ListChecks,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";

import {
  activityInRange,
  flattenSubmissions,
  loadActivities,
  loadList,
   seedBatches,
seedCourses,
  seedStudents,
  seedAssignments,
} from "../../../services/adminData";

import "./Dashboard.css";

/* DATA */

const attendanceToday = { present: 74, absent: 18, late: 3 };

const batchAttendance = [
  { id: 1, batch: "BCA - 01", cls: "Class 1", present: 32, total: 32 },
  { id: 2, batch: "BCA - 02", cls: "Class 1", present: 30, total: 32 },
  { id: 3, batch: "BT - 01", cls: "Class 2", present: 28, total: 32 },
  { id: 4, batch: "BT - 02", cls: "Class 2", present: 25, total: 30 },
];

const initialTodos = [
  { id: 1, title: "Mark today's attendance", note: "3 batches waiting for attendance", priority: "High", time: "Today, 10:00 AM", path: "/admin/attendance" },
  { id: 2, title: "Review pending assignments", note: "12 assignments to review", priority: "Medium", time: "Today, 01:00 PM", path: "/admin/assignments" },
  { id: 3, title: "Verify fee payments", note: "8 payments to verify", priority: "Low", time: "Today, 03:00 PM", path: "/admin/fees" },
  { id: 4, title: "Send announcements", note: "2 pending notifications", priority: "Medium", time: "Today, 05:00 PM", path: "/admin/notifications" },
  { id: 5, title: "Update study materials", note: "Python Batch 03 notes", priority: "Low", time: "Tomorrow, 11:00 AM", path: "/admin/study-materials" },
  { id: 6, title: "Create next month's batches", note: "BCA-03 and BT-03", priority: "Medium", time: "Tomorrow, 02:00 PM", path: "/admin/batches" },
];

const INITIAL_TODO_COUNT = 4;

const ACTIVITY_ICONS = {
  student: UserPlus,
  batch: Users,
  assignment: FileText,
  fee: IndianRupee,
  course: Layers,
};

const ACTIVITY_RANGES = [
  { key: "today", label: "Today", empty: "No activity recorded today." },
  { key: "yesterday", label: "Yesterday", empty: "No activity recorded yesterday." },
  { key: "week", label: "Last 7 Days", empty: "No activity recorded in the last 7 days." },
];

const recentTabs = {
  Students: {
    path: "/admin/students",
    columns: [
      { key: "id", label: "Student ID" },
      { key: "name", label: "Name", avatar: true },
      { key: "cls", label: "Class" },
      { key: "batch", label: "Batch" },
      { key: "course", label: "Course" },
      { key: "added", label: "Date Added" },
      { key: "status", label: "Status" },
    ],
    rows: [
      { id: "STU001", name: "Rahul Sharma", cls: "Class 1", batch: "BCA-01", course: "BCA", added: "05 Oct 2026, 09:32 AM", status: "Active" },
      { id: "STU002", name: "Priya Patel", cls: "Class 1", batch: "BCA-02", course: "BCA", added: "05 Oct 2026, 09:15 AM", status: "Active" },
      { id: "STU003", name: "Amit Kumar", cls: "Class 2", batch: "BT-01", course: "B.Tech", added: "05 Oct 2026, 08:50 AM", status: "Active" },
      { id: "STU004", name: "Neha Singh", cls: "Class 2", batch: "BT-01", course: "B.Tech", added: "05 Oct 2026, 08:20 AM", status: "Active" },
    ],
  },
  Batches: {
    path: "/admin/batches",
    columns: [
      { key: "id", label: "Batch Code" },
      { key: "name", label: "Batch Name" },
      { key: "course", label: "Course" },
      { key: "students", label: "Students" },
      { key: "added", label: "Date Added" },
      { key: "status", label: "Status" },
    ],
    rows: [
      { id: "BCA-02", name: "BCA - Batch 02", course: "BCA", students: 30, added: "05 Oct 2026, 09:45 AM", status: "Active" },
      { id: "BT-02", name: "B.Tech - Batch 02", course: "B.Tech", students: 26, added: "04 Oct 2026, 04:10 PM", status: "Active" },
      { id: "BC-02", name: "B.Com - Batch 02", course: "B.Com", students: 22, added: "03 Oct 2026, 11:05 AM", status: "Active" },
      { id: "MCA-01", name: "MCA - Batch 01", course: "MCA", students: 18, added: "02 Oct 2026, 02:30 PM", status: "Inactive" },
    ],
  },
  Courses: {
    path: "/admin/courses",
    columns: [
      { key: "id", label: "Course ID" },
      { key: "name", label: "Course" },
      { key: "duration", label: "Duration" },
      { key: "batches", label: "Batches" },
      { key: "added", label: "Date Added" },
      { key: "status", label: "Status" },
    ],
    rows: [
      { id: "CRS008", name: "Python Full Stack", duration: "6 months", batches: 2, added: "04 Oct 2026, 11:20 AM", status: "Active" },
      { id: "CRS007", name: "AI & Machine Learning", duration: "8 months", batches: 1, added: "01 Oct 2026, 10:00 AM", status: "Active" },
      { id: "CRS006", name: "Data Analytics", duration: "4 months", batches: 1, added: "28 Sep 2026, 03:45 PM", status: "Active" },
      { id: "CRS005", name: "Web Development", duration: "5 months", batches: 2, added: "25 Sep 2026, 01:15 PM", status: "Active" },
    ],
  },
  Assignments: {
    path: "/admin/assignments",
    columns: [
      { key: "id", label: "ID" },
      { key: "name", label: "Title" },
      { key: "course", label: "Course" },
      { key: "batch", label: "Batch" },
      { key: "added", label: "Date Added" },
      { key: "status", label: "Status" },
    ],
    rows: [
      { id: "AS012", name: "HTML Basics", course: "Web Development", batch: "WD-01", added: "04 Oct 2026, 10:10 AM", status: "Active" },
      { id: "AS011", name: "Python Project", course: "Python", batch: "PY-01", added: "03 Oct 2026, 02:40 PM", status: "Active" },
      { id: "AS010", name: "Database Design", course: "DBMS", batch: "DB-01", added: "02 Oct 2026, 09:55 AM", status: "Active" },
      { id: "AS009", name: "Java Program", course: "Java", batch: "JA-01", added: "01 Oct 2026, 04:20 PM", status: "Inactive" },
    ],
  },
};

const SUBMITTED_LIMIT = 5;

/* HELPERS */

const percent = (part, whole) =>
  whole ? Math.round((part / whole) * 100) : 0;

const formatHeaderDate = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const rest = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `${weekday}, ${rest}`;
};

const formatShortDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const stampLabel = (iso) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const days = Math.round(
    (startOfDay(new Date()) - startOfDay(d)) / 86400000
  );

  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;

  return `${d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  })}, ${time}`;
};

const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const AVATAR_TONES = ["tone-orange", "tone-blue", "tone-green", "tone-purple"];

const levelFor = (value) => {
  if (value >= 90) return "good";
  if (value >= 80) return "ok";
  return "low";
};

/* SMALL COMPONENTS */

function StatusPill({ status }) {
  return (
    <span className={`dash-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function KpiCards({ totals }) {
  const cards = [
    { Icon: Users, title: "Total Students", value: totals.students, delta: "12%", note: "vs. last month", to: "/admin/students" },
    { Icon: BookOpen, title: "Total Courses", value: totals.courses, delta: "1", note: "vs. last month", to: "/admin/courses" },
    { Icon: Layers, title: "Active Batches", value: totals.batches, delta: "1", note: "vs. last month", to: "/admin/batches" },
    { Icon: CalendarCheck, title: "Today's Attendance", value: `${totals.attendance}%`, delta: "6%", note: "vs. yesterday", to: "/admin/attendance" },
  ];

  return (
    <section className="dash-kpis" aria-label="Key numbers">
      {cards.map(({ Icon, title, value, delta, note, to }) => (
        <Link to={to} className="dash-kpi" key={title}>
          <span className="dash-kpi-icon" aria-hidden="true">
            <Icon size={28} strokeWidth={1.8} />
          </span>
          <div className="dash-kpi-text">
            <p>{title}</p>
            <h3>{value}</h3>
            <span className="dash-kpi-delta">
              <ArrowUp size={14} aria-hidden="true" />
              <strong>{delta}</strong>
              <em>{note}</em>
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}

function TodoList() {
  const navigate = useNavigate();
  const [todos, setTodos] = useState(initialTodos);
  const [done, setDone] = useState(() => new Set());
  const [showAll, setShowAll] = useState(false);

  const toggle = (id) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const visible = showAll ? todos : todos.slice(0, INITIAL_TODO_COUNT);
  const remaining = todos.length - done.size;

  const clearDone = () => {
    setTodos((prev) => prev.filter((t) => !done.has(t.id)));
    setDone(new Set());
  };

  return (
    <section className="dash-card" aria-labelledby="todo-heading">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="dash-card-icon" aria-hidden="true">
            <ListChecks size={19} />
          </span>
          <h2 id="todo-heading">To-Do List</h2>
        </div>

        <button
          type="button"
          className="dash-link"
          onClick={() => setShowAll((prev) => !prev)}
          aria-expanded={showAll}
        >
          {showAll ? "Show less" : "View All"}
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <ul className="todo-list">
        {visible.length === 0 && (
          <li className="dash-empty">
            You&rsquo;re all caught up. No tasks left.
          </li>
        )}

        {visible.map((t) => (
          <li
            key={t.id}
            className={`todo-item ${done.has(t.id) ? "is-done" : ""}`}
          >
            <input
              type="checkbox"
              className="todo-check"
              checked={done.has(t.id)}
              onChange={() => toggle(t.id)}
              aria-label={`Mark "${t.title}" as done`}
            />

            <div className="todo-text">
              <span className="todo-title">{t.title}</span>
              <span className="todo-note">{t.note}</span>
            </div>

            <div className="todo-meta">
              <span className={`priority priority-${t.priority.toLowerCase()}`}>
                {t.priority}
              </span>
              <span className="todo-time">{t.time}</span>
            </div>

            <button
              type="button"
              className="todo-go"
              onClick={() => navigate(t.path)}
              aria-label={`Open ${t.title}`}
            >
              <ChevronRight size={17} />
            </button>
          </li>
        ))}
      </ul>

      <div className="todo-footer">
        <span>
          {remaining} {remaining === 1 ? "task" : "tasks"} left
        </span>
        {done.size > 0 && (
          <button type="button" className="dash-link" onClick={clearDone}>
            Clear completed
          </button>
        )}
      </div>
    </section>
  );
}

/* CUSTOM DATE DROPDOWN */

function ActivityDropdown({ range, setRange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = ACTIVITY_RANGES.find(
    (option) => option.key === range
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const chooseOption = (key) => {
    setRange(key);
    setIsOpen(false);
  };

  return (
    <div className="dash-activity-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className={`dash-activity-dropdown-trigger ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Filter activity by date"
      >
        <span>{selectedOption?.label}</span>
        <ChevronDown
          size={16}
          className="dash-activity-dropdown-arrow"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          className="dash-activity-dropdown-menu"
          role="listbox"
          aria-label="Activity date range"
        >
          {ACTIVITY_RANGES.map((option) => {
            const isSelected = range === option.key;

            return (
              <li key={option.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`dash-activity-dropdown-option ${
                    isSelected ? "is-selected" : ""
                  }`}
                  onClick={() => chooseOption(option.key)}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check size={16} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* RECENT ACTIVITY */

function RecentActivity() {
  const [records] = useState(() => loadActivities());
  const [range, setRange] = useState("today");

  const current = ACTIVITY_RANGES.find((r) => r.key === range);

  const visible = useMemo(
    () =>
      records
        .filter((a) => activityInRange(a.at, range))
        .sort((a, b) => new Date(b.at) - new Date(a.at)),
    [records, range]
  );

  return (
    <section className="dash-card" aria-labelledby="activity-heading">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="dash-card-icon" aria-hidden="true">
            <Zap size={19} />
          </span>
          <h2 id="activity-heading">Recent Activity</h2>
        </div>

        <div className="dash-card-tools">
          <ActivityDropdown range={range} setRange={setRange} />
        </div>
      </div>

      <ul
        className={`activity-list ${visible.length > 5 ? "is-scroll" : ""}`}
        aria-live="polite"
      >
        {visible.length === 0 && (
          <li className="dash-empty">{current.empty}</li>
        )}

        {visible.map((a) => {
          const Icon = ACTIVITY_ICONS[a.type] || Zap;

          return (
            <li key={a.id} className="activity-item">
              <span className="activity-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div className="activity-text">
                <span className="activity-title">{a.title}</span>
                <span className="activity-sub">{a.sub}</span>
              </div>
              <span className="activity-time">{stampLabel(a.at)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function AttendanceDonut({ value }) {
  const size = 132;
  const stroke = 13;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);

  return (
    <div className="donut" role="img" aria-label={`${value}% present today`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="donut-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="donut-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="donut-label">
        <strong>{value}%</strong>
        <span>Present</span>
      </div>
    </div>
  );
}

function TodayAttendance({ counts, total, presentPercent }) {
  const legend = [
    { key: "present", label: "Present", value: counts.present, tone: "dot-present" },
    { key: "absent", label: "Absent", value: counts.absent, tone: "dot-absent" },
    { key: "late", label: "Late", value: counts.late, tone: "dot-late" },
    { key: "total", label: "Total Students", value: total, tone: "dot-total" },
  ];

  return (
    <section className="dash-card" aria-labelledby="attendance-heading">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="dash-card-icon" aria-hidden="true">
            <CalendarCheck size={19} />
          </span>
          <h2 id="attendance-heading">Today&rsquo;s Attendance</h2>
        </div>

        <Link to="/admin/attendance" className="dash-link">
          View Details <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="attendance-body">
        <div className="attendance-summary">
          <AttendanceDonut value={presentPercent} />

          <ul className="attendance-legend">
            {legend.map((item) => (
              <li key={item.key}>
                <span className={`legend-dot ${item.tone}`} aria-hidden="true" />
                <span className="legend-label">{item.label}</span>
                <span className="legend-value">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="batchwise">
          <div className="batchwise-header">
            <h3>Batch-wise Attendance</h3>
            <Link to="/admin/attendance" className="dash-link">
              View All <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <ul className="batchwise-list">
            {batchAttendance.map((b) => {
              const pct = percent(b.present, b.total);

              return (
                <li key={b.id} className="batchwise-row">
                  <span className="batchwise-name">{b.batch}</span>
                  <span className="batchwise-class">{b.cls}</span>
                  <span className="batchwise-count">
                    {b.present} / {b.total}
                  </span>
                  <div
                    className={`batchwise-track level-${levelFor(pct)}`}
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${b.batch} attendance`}
                  >
                    <div
                      className="batchwise-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="batchwise-percent">{pct}%</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

function RecentTable() {
  const tabNames = Object.keys(recentTabs);
  const [tab, setTab] = useState(tabNames[0]);
  const { columns, rows, path } = recentTabs[tab];

  return (
    <section className="dash-card" aria-labelledby="recent-heading">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="dash-card-icon" aria-hidden="true">
            <Clock size={19} />
          </span>
          <h2 id="recent-heading">Recently Created / Updated</h2>
        </div>

        <Link to={path} className="dash-link">
          View All <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="recent-tabs" role="group" aria-label="Choose what to show">
        {tabNames.map((name) => (
          <button
            key={name}
            type="button"
            className="recent-tab"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="dash-table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key} data-label={col.label}>
                    {col.key === "status" ? (
                      <StatusPill status={row.status} />
                    ) : col.avatar ? (
                      <span className="person-cell">
                        <span
                          className={`person-avatar ${
                            AVATAR_TONES[rowIndex % AVATAR_TONES.length]
                          }`}
                          aria-hidden="true"
                        >
                          {initials(row.name)}
                        </span>
                        {row.name}
                      </span>
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SubmittedAssignments() {
  const navigate = useNavigate();

  const [rows] = useState(() =>
    flattenSubmissions(
      loadList("assignments", seedAssignments)
    ).slice(0, SUBMITTED_LIMIT)
  );

  const openSubmission = (row) =>
    navigate(
      `/admin/assignments?id=${encodeURIComponent(
        row.assignmentId
      )}&student=${encodeURIComponent(row.student)}&view=pdf`
    );

  return (
    <section className="dash-card" aria-labelledby="submitted-heading">
      <div className="dash-card-header">
        <div className="dash-card-title">
          <span className="dash-card-icon" aria-hidden="true">
            <FileText size={19} />
          </span>
          <h2 id="submitted-heading">Submitted Assignments</h2>
        </div>

        <Link to="/admin/assignments" className="dash-link">
          View All <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="dash-table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Student</th>
              <th scope="col">Course</th>
              <th scope="col">Submitted On</th>
              <th scope="col">Status</th>
              <th scope="col">Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="dash-empty">
                  No assignments have been submitted yet.
                </td>
              </tr>
            )}

            {rows.map((r) => (
              <tr key={r.key}>
                <td data-label="Title">{r.title}</td>
                <td data-label="Student">{r.student}</td>
                <td data-label="Course">{r.course}</td>
                <td data-label="Submitted On">{formatShortDate(r.date)}</td>
                <td data-label="Status">
                  <StatusPill status={r.status} />
                </td>
                <td data-label="Action">
                  <button
                    type="button"
                    className="dash-view-btn"
                    onClick={() => openSubmission(r)}
                    aria-label={`View ${r.student}'s submission for ${r.title}`}
                  >
                    <Eye size={14} aria-hidden="true" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* PAGE */

function Dashboard() {
  const totalMarked =
    attendanceToday.present +
    attendanceToday.absent +
    attendanceToday.late;

  const presentPercent = percent(attendanceToday.present, totalMarked);

    const totals = useMemo(
    () => ({
      students: loadList("students", seedStudents).length,
      courses: loadList("courses", seedCourses).filter((c) => c.status === "Active").length,
      batches: loadList("batches", seedBatches).filter((b) => b.status === "Active").length,
      attendance: presentPercent,
    }),
    [presentPercent]
  );

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dash-page-header">
          <div>
            <h1>Dashboard</h1>
            <p>Manage your institute operations efficiently.</p>
          </div>

          <div className="dash-date">
            <CalendarDays size={19} aria-hidden="true" />
            <span>{formatHeaderDate()}</span>
          </div>
        </header>

        <KpiCards totals={totals} />

        <div className="dash-row dash-row-top">
          <TodoList />
          <RecentActivity />
          <TodayAttendance
            counts={attendanceToday}
            total={totalMarked}
            presentPercent={presentPercent}
          />
        </div>

        <div className="dash-row dash-row-bottom">
          <RecentTable />
          <SubmittedAssignments />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;