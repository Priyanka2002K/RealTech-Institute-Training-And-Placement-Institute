import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarCheck,
  CalendarDays,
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
  dayOffset,
  flattenSubmissions,
  isoDaysAgo,
  loadActivities,
  loadList,
  seedAssignments,
  seedBatches,
  seedCourses,
  seedFees,
  seedStudents,
} from "../../../services/adminData";

import "./Dashboard.css";


/* ---------------------------------------------------------
   DATA
   Students, courses, batches, fees, assignments and activity
   all come from the shared data layer (services/adminData.js),
   so every number here matches the other admin pages.
   Only "today's attendance" is still demo data until the
   Attendance page is connected to the backend.
--------------------------------------------------------- */

const LATE_TODAY = 3; // demo value
const ABSENT_PER_BATCH = [0, 2, 4, 5]; // demo values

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

const SUBMITTED_LIMIT = 5;

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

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

/* "Today, 10:24 AM" / "Yesterday, 04:32 PM" / "03 Oct, 02:05 PM" */
const stampLabel = (iso) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}, ${time}`;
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

/* Everything the page shows, worked out once when it opens */
function loadDashboardData() {
  const students = loadList("students", seedStudents);
  const courses = loadList("courses", seedCourses);
  const batches = loadList("batches", seedBatches);
  const fees = loadList("fees", seedFees);
  const assignments = loadList("assignments", seedAssignments);

  const month = isoDaysAgo(0).slice(0, 7);
  const today = dayOffset(0);
  const activeBatches = batches.filter((b) => b.status === "Active");

  /* demo attendance, built from the real active batches so the totals agree */
  const batchRows = activeBatches.map((b, i) => ({
    id: b.id,
    batch: b.name,
    cls: b.course,
    total: b.students,
    present: Math.max(0, b.students - ABSENT_PER_BATCH[i % ABSENT_PER_BATCH.length]),
  }));
  const totalMarked = batchRows.reduce((s, r) => s + r.total, 0);
  const present = batchRows.reduce((s, r) => s + r.present, 0);
  const absentAll = totalMarked - present;
  const late = Math.min(LATE_TODAY, absentAll);

  const toReview = assignments.reduce(
    (n, a) => n + a.entries.filter((e) => e.status === "Submitted").length,
    0
  );
  const overdueFees = fees.filter((r) => {
    const paid = r.history.reduce((s, p) => s + p.amount, 0);
    return paid < r.total && r.dueDate < today;
  }).length;

  return {
    totals: {
      students: students.length,
      newStudents: students.filter((s) => s.joiningDate.slice(0, 7) === month).length,
      courses: courses.length,
      activeCourses: courses.filter((c) => c.status === "Active").length,
      batches: activeBatches.length,
      allBatches: batches.length,
    },
    attendance: {
      counts: { present, absent: absentAll - late, late },
      total: totalMarked,
      percent: percent(present, totalMarked),
      batchRows,
    },
    todos: [
      { id: 1, title: "Mark today's attendance", note: `${plural(activeBatches.length, "active batch")} to mark`, priority: "High", time: "Today, 10:00 AM", path: "/admin/attendance" },
      { id: 2, title: "Review submitted assignments", note: `${plural(toReview, "submission")} to review`, priority: "Medium", time: "Today, 01:00 PM", path: "/admin/assignments" },
      { id: 3, title: "Follow up on overdue fees", note: `${plural(overdueFees, "student")} past the due date`, priority: "High", time: "Today, 03:00 PM", path: "/admin/fees" },
      { id: 4, title: "Send announcements", note: "Share updates with students", priority: "Medium", time: "Today, 05:00 PM", path: "/admin/notifications" },
      { id: 5, title: "Update study materials", note: "Upload new notes and slides", priority: "Low", time: "Tomorrow, 11:00 AM", path: "/admin/study-materials" },
      { id: 6, title: "Create next month's batches", note: "Plan the next intake", priority: "Medium", time: "Tomorrow, 02:00 PM", path: "/admin/batches" },
    ],
    recent: {
      Students: {
        path: "/admin/students",
        columns: [
          { key: "id", label: "Student ID" },
          { key: "name", label: "Name", avatar: true },
          { key: "course", label: "Course" },
          { key: "batch", label: "Batch" },
          { key: "added", label: "Joined" },
          { key: "status", label: "Status" },
        ],
        rows: [...students]
          .sort((a, b) => b.joiningDate.localeCompare(a.joiningDate))
          .slice(0, 4)
          .map((s) => ({
            id: s.id,
            name: s.name,
            course: s.course,
            batch: s.batch,
            added: formatShortDate(s.joiningDate),
            status: s.status,
          })),
      },
      Batches: {
        path: "/admin/batches",
        columns: [
          { key: "id", label: "Batch Code" },
          { key: "name", label: "Batch Name" },
          { key: "course", label: "Course" },
          { key: "students", label: "Students" },
          { key: "timing", label: "Timing" },
          { key: "status", label: "Status" },
        ],
        rows: batches
          .slice(-4)
          .reverse()
          .map((b) => ({
            id: b.code,
            name: b.name,
            course: b.course,
            students: b.students,
            timing: b.timing,
            status: b.status,
          })),
      },
      Courses: {
        path: "/admin/courses",
        columns: [
          { key: "id", label: "Course ID" },
          { key: "name", label: "Course" },
          { key: "duration", label: "Duration" },
          { key: "batches", label: "Batches" },
          { key: "students", label: "Students" },
          { key: "status", label: "Status" },
        ],
        rows: courses.slice(0, 4).map((c) => ({
          id: c.id,
          name: c.name,
          duration: c.duration,
          batches: c.batches,
          students: c.students,
          status: c.status,
        })),
      },
      Assignments: {
        path: "/admin/assignments",
        columns: [
          { key: "id", label: "ID" },
          { key: "name", label: "Title" },
          { key: "course", label: "Course" },
          { key: "batch", label: "Batch" },
          { key: "due", label: "Due Date" },
          { key: "status", label: "Status" },
        ],
        rows: [...assignments]
          .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
          .slice(0, 4)
          .map((a) => ({
            id: a.id,
            name: a.title,
            course: a.course,
            batch: a.batch,
            due: formatShortDate(a.dueDate),
            status: a.status,
          })),
      },
    },
  };
}

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function StatusPill({ status }) {
  return (
    <span className={`dash-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function KpiCards({ cards }) {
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
              {delta && (
                <>
                  <ArrowUp size={14} aria-hidden="true" />
                  <strong>{delta}</strong>
                </>
              )}
              <em>{note}</em>
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}

function TodoList({ initial }) {
  const navigate = useNavigate();
  const [todos, setTodos] = useState(initial);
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

  /* completed tasks drop out of the list after being ticked */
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
          <li className="dash-empty">You&rsquo;re all caught up. No tasks left.</li>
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

function RecentActivity() {
  /* real activity records, each with its own timestamp */
  const [records] = useState(() => loadActivities());
  const [range, setRange] = useState("today"); // today is the default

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
          <select
            className="dash-filter"
            aria-label="Filter activity by date"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            {ACTIVITY_RANGES.map((r) => (
              <option key={r.key} value={r.key}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      <ul
        className={`activity-list ${visible.length > 5 ? "is-scroll" : ""}`}
        aria-live="polite"
      >
        {visible.length === 0 && <li className="dash-empty">{current.empty}</li>}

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

function TodayAttendance({ counts, total, presentPercent, rows }) {
  const legend = [
    { key: "present", label: "Present", value: counts.present, tone: "dot-present" },
    { key: "absent", label: "Absent", value: counts.absent, tone: "dot-absent" },
    { key: "late", label: "Late", value: counts.late, tone: "dot-late" },
    { key: "total", label: "Students marked", value: total, tone: "dot-total" },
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
            {rows.slice(0, 4).map((b) => {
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
                    <div className="batchwise-fill" style={{ width: `${pct}%` }} />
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

function RecentTable({ tabs }) {
  const tabNames = Object.keys(tabs);
  const [tab, setTab] = useState(tabNames[0]);
  const { columns, rows, path } = tabs[tab];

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
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="dash-empty">
                  Nothing to show yet.
                </td>
              </tr>
            )}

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

  /* real submissions taken from the same assignment records the
     Assignments page uses: newest first */
  const [rows] = useState(() =>
    flattenSubmissions(loadList("assignments", seedAssignments)).slice(0, SUBMITTED_LIMIT)
  );

  /* opens the Assignments page with this one assignment selected and
     this student's submitted PDF showing */
  const openSubmission = (row) =>
    navigate(
      `/admin/assignments?id=${encodeURIComponent(row.assignmentId)}&student=${encodeURIComponent(row.student)}&view=pdf`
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

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Dashboard() {
  const data = useMemo(() => loadDashboardData(), []);
  const { totals, attendance } = data;

  const cards = [
    {
      Icon: Users,
      title: "Total Students",
      value: totals.students,
      delta: totals.newStudents > 0 ? `+${totals.newStudents}` : "",
      note: "joined this month",
      to: "/admin/students",
    },
    {
      Icon: BookOpen,
      title: "Total Courses",
      value: totals.courses,
      note: `${totals.activeCourses} active`,
      to: "/admin/courses",
    },
    {
      Icon: Layers,
      title: "Active Batches",
      value: totals.batches,
      note: `${totals.allBatches} batches in total`,
      to: "/admin/batches",
    },
    {
      Icon: CalendarCheck,
      title: "Today's Attendance",
      value: `${attendance.percent}%`,
      note: "of students marked present",
      to: "/admin/attendance",
    },
  ];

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

        <KpiCards cards={cards} />

        <div className="dash-row dash-row-top">
          <TodoList initial={data.todos} />
          <RecentActivity />
          <TodayAttendance
            counts={attendance.counts}
            total={attendance.total}
            presentPercent={attendance.percent}
            rows={attendance.batchRows}
          />
        </div>

        <div className="dash-row dash-row-bottom">
          <RecentTable tabs={data.recent} />
          <SubmittedAssignments />
        </div>
      </div>
    </div>
  );
}

export default Dashboard; 