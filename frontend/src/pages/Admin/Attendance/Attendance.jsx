import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import "./Attendance.css";

/* ---------------------------------------------------------
   DATA
   Replace buildRecords() with your API response (fetch in
   useEffect). Each record is one class session of a batch:
   how many students were present and absent that day.
   Everything on the page is calculated from the records that
   match the Batch and Course filters.
--------------------------------------------------------- */

const BATCHES = ["Batch 01", "Batch 02", "Batch 03"];
const COURSES = [
  "Python",
  "Java",
  "Web Development",
  "DSA",
  "SQL & My SQL",
  "AI & ML",
];

const BATCH_SIZE = { "Batch 01": 32, "Batch 02": 30, "Batch 03": 28 };
const MONTH_KEYS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
const SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM"];
const pad = (n) => String(n).padStart(2, "0");

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const MIN_REQUIRED = 75; // below this = attendance shortage
const WARN_BELOW = 80; // below this = close to the limit
const STEP = 10; // records shown at a time

const LEVEL_LABEL = { good: "Excellent", warn: "Average", low: "Bad" };
const STATUS_FILTERS = ["All", "Excellent", "Average", "Bad"];
const Y_TICKS = [100, 80, 60, 40, 20, 0];

const BATCH_OPTIONS = [
  { value: "All", label: "All Batches" },
  ...BATCHES.map((b) => ({ value: b, label: b })),
];
const COURSE_OPTIONS = [
  { value: "All", label: "All Courses" },
  ...COURSES.map((c) => ({ value: c, label: c })),
];

const round1 = (n) => Math.round(n * 10) / 10;

const levelFor = (value) => {
  if (value < MIN_REQUIRED) return "low";
  if (value < WARN_BELOW) return "warn";
  return "good";
};

/* Demo data: four classes a month for every batch and course */
function buildRecords() {
  const list = [];
  let id = 1;
  BATCHES.forEach((batch, b) => {
    COURSES.forEach((course, c) => {
      MONTH_KEYS.forEach((key, m) => {
        [4, 11, 18, 25].forEach((day, d) => {
          const total = BATCH_SIZE[batch];
          const seed = (b * 7 + c * 5 + m * 3 + d * 11 + b * c) % 8;
          const absent = Math.min(total - 1, ((b + c) % 4) + seed);
          const present = total - absent;
          const pct = round1((present / total) * 100);
          list.push({
            id: id++,
            date: `${key}-${pad(day)}`,
            batch,
            course,
            type: (c + d) % 2 === 0 ? "Theory" : "Lab",
            time: SLOTS[(c + d) % SLOTS.length],
            total,
            present,
            absent,
            pct,
            level: levelFor(pct),
          });
        });
      });
    });
  });
  return list;
}

const RECORDS = buildRecords();

const toDate = (iso) => new Date(`${iso}T00:00:00`);

const formatDate = (iso) =>
  toDate(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const monthKey = (iso) => iso.slice(0, 7);

const monthLabel = (key) =>
  toDate(`${key}-01`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const monthShort = (key) =>
  toDate(`${key}-01`).toLocaleDateString("en-US", { month: "short" });

/* attendance % of a group of classes = present seats / all seats */
const rate = (list) => {
  const seats = list.reduce((s, r) => s + r.total, 0);
  const present = list.reduce((s, r) => s + r.present, 0);
  return seats ? (present / seats) * 100 : 0;
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

/* Custom dropdown so the hover colour follows the theme
   (a native <select> list is drawn by the browser). */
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
    <div className="att-dropdown" ref={wrapRef}>
      <button
        type="button"
        className="att-dropdown-btn"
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
        <ul
          className="att-dropdown-menu"
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`att-dropdown-option ${i === active ? "is-active" : ""} ${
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

function StatusBadge({ level }) {
  return (
    <span className={`att-status status-${level}`}>{LEVEL_LABEL[level]}</span>
  );
}

function ProgressRing({ value }) {
  const size = 56;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(value, 0), 100) / 100);

  return (
    <svg
      className="progress-ring"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      <circle
        className="ring-track"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        className="ring-value"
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
  );
}

function SummaryCards({ overall, trend, totals }) {
  const TrendIcon = trend >= 0 ? TrendingUp : TrendingDown;

  return (
    <section className="att-summary" aria-label="Attendance summary">
      <div className="att-tile">
        <ProgressRing value={overall} />
        <div className="tile-text">
          <h3>{overall.toFixed(1)}%</h3>
          <p>Overall Attendance</p>
          <span className={`trend ${trend >= 0 ? "trend-up" : "trend-down"}`}>
            <TrendIcon size={14} aria-hidden="true" />
            {Math.abs(trend).toFixed(1)}% from last month
          </span>
        </div>
      </div>

      <div className="att-tile">
        <div className="tile-icon">
          <CalendarDays size={24} />
        </div>
        <div className="tile-text">
          <h3>{totals.classes}</h3>
          <p>Total Classes</p>
          <span className="tile-note">This semester</span>
        </div>
      </div>

      <div className="att-tile">
        <div className="tile-icon tile-icon-green">
          <CircleCheck size={24} />
        </div>
        <div className="tile-text">
          <h3>{totals.present.toLocaleString("en-IN")}</h3>
          <p>Total Present</p>
          <span className="tile-note">Student attendances</span>
        </div>
      </div>

      <div className="att-tile">
        <div className="tile-icon tile-icon-red">
          <CircleX size={24} />
        </div>
        <div className="tile-text">
          <h3>{totals.absent.toLocaleString("en-IN")}</h3>
          <p>Total Absent</p>
          <span className="tile-note">Student absences</span>
        </div>
      </div>
    </section>
  );
}

function OverviewChart({ monthly }) {
  return (
    <section className="att-card" aria-labelledby="overview-heading">
      <div className="card-heading">
        <span className="card-icon" aria-hidden="true">
          <ChartColumn size={20} />
        </span>
        <h2 id="overview-heading">Attendance Overview</h2>
      </div>

      <div className="chart">
        <div className="chart-y" aria-hidden="true">
          {Y_TICKS.map((t) => (
            <span key={t} style={{ "--v": t }}>
              {t}%
            </span>
          ))}
        </div>

        <div className="chart-main">
          <div
            className="chart-plot"
            role="img"
            aria-label={`Monthly attendance: ${monthly
              .map((m) => `${m.month} ${m.value}%`)
              .join(", ")}`}
          >
            {monthly.map((m) => (
              <div className="bar-col" key={m.month} style={{ "--v": m.value }}>
                <span className="bar-value">{m.value}%</span>
                <div className="bar" />
              </div>
            ))}
          </div>

          <div className="chart-x" aria-hidden="true">
            {monthly.map((m) => (
              <span key={m.month}>{m.month}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Breakdown({ title, rows }) {
  return (
    <section className="att-card" aria-labelledby="breakdown-heading">
      <div className="card-heading">
        <span className="card-icon" aria-hidden="true">
          <BookOpen size={20} />
        </span>
        <h2 id="breakdown-heading">{title}</h2>
      </div>

      <ul className="subject-list">
        {rows.map((s) => (
          <li key={s.name} className="subject-row">
            <span className="subject-name">{s.name}</span>
            <span className="subject-percent">{s.value}%</span>
            <div
              className={`subject-track level-${levelFor(s.value)}`}
              role="progressbar"
              aria-valuenow={s.value}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${s.name} attendance`}
            >
              <div className="subject-fill" style={{ width: `${s.value}%` }} />
            </div>
          </li>
        ))}
      </ul>

      <p className="subject-note">
        Minimum required attendance is {MIN_REQUIRED}%.
      </p>
    </section>
  );
}

function RecordsTable({ list }) {
  const [status, setStatus] = useState("All");
  const [month, setMonth] = useState("All");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(STEP);

  const monthOptions = useMemo(
    () => [
      { value: "All", label: "All months" },
      ...[...new Set(list.map((r) => monthKey(r.date)))]
        .sort()
        .reverse()
        .map((m) => ({ value: m, label: monthLabel(m) })),
    ],
    [list]
  );

  const countFor = (f) =>
    f === "All"
      ? list.length
      : list.filter((r) => LEVEL_LABEL[r.level] === f).length;

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return list
      .filter(
        (r) =>
          (status === "All" || LEVEL_LABEL[r.level] === status) &&
          (month === "All" || monthKey(r.date) === month) &&
          (!search ||
            r.course.toLowerCase().includes(search) ||
            r.batch.toLowerCase().includes(search))
      )
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          a.batch.localeCompare(b.batch) ||
          a.course.localeCompare(b.course)
      );
  }, [list, status, month, query]);

  /* start from the first page of results whenever a filter changes */
  useEffect(() => setShown(STEP), [status, month, query]);

  const rows = visible.slice(0, shown);

  return (
    <section className="att-card records-card" aria-labelledby="records-heading">
      <div className="records-toolbar">
        <div className="card-heading no-margin">
          <span className="card-icon" aria-hidden="true">
            <CalendarCheck size={20} />
          </span>
          <h2 id="records-heading">Attendance Records</h2>
        </div>

        <div className="records-controls">
          <div className="att-filter-tabs" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className="att-filter-tab"
                aria-pressed={status === f}
                onClick={() => setStatus(f)}
              >
                {f}
                <span className="att-filter-count">{countFor(f)}</span>
              </button>
            ))}
          </div>

          <Dropdown
            label="Filter by month"
            value={month}
            options={monthOptions}
            onChange={setMonth}
          />

          <label className="att-table-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search course or batch"
              aria-label="Search course or batch"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="records-table-wrapper">
        <table className="records-table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Course</th>
              <th scope="col">Batch</th>
              <th scope="col">Class Type</th>
              <th scope="col">Time</th>
              <th scope="col">Present</th>
              <th scope="col">Absent</th>
              <th scope="col">Attendance</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr className="empty-row">
                <td colSpan={9}>No records match your filters.</td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Date">
                  <span className="att-cell-main">{formatDate(r.date)}</span>
                </td>
                <td data-label="Course">
                  <span className="att-cell-main">{r.course}</span>
                </td>
                <td data-label="Batch">{r.batch}</td>
                <td data-label="Class Type">{r.type}</td>
                <td data-label="Time">{r.time}</td>
                <td data-label="Present">
                  {r.present} / {r.total}
                </td>
                <td data-label="Absent">{r.absent}</td>
                <td data-label="Attendance">
                  <span className="att-cell-main">{r.pct}%</span>
                </td>
                <td data-label="Status">
                  <StatusBadge level={r.level} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="att-table-footer" aria-live="polite">
        <span>
          Showing {rows.length} of {visible.length} classes
        </span>
        {visible.length > shown && (
          <button
            type="button"
            className="att-more-btn"
            onClick={() => setShown(shown + STEP)}
          >
            Show more
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Attendance() {
  const [batch, setBatch] = useState("All");
  const [course, setCourse] = useState("All");

  /* the Batch and Course filters decide which records the whole page uses */
  const scoped = useMemo(
    () =>
      RECORDS.filter(
        (r) =>
          (batch === "All" || r.batch === batch) &&
          (course === "All" || r.course === course)
      ),
    [batch, course]
  );

  const totals = useMemo(
    () => ({
      classes: scoped.length,
      present: scoped.reduce((s, r) => s + r.present, 0),
      absent: scoped.reduce((s, r) => s + r.absent, 0),
    }),
    [scoped]
  );

  const overall = round1(rate(scoped));

  const monthly = useMemo(
    () =>
      MONTH_KEYS.map((key) => ({
        month: monthShort(key),
        value: round1(rate(scoped.filter((r) => monthKey(r.date) === key))),
      })),
    [scoped]
  );

  const trend =
    monthly.length > 1
      ? monthly[monthly.length - 1].value - monthly[monthly.length - 2].value
      : 0;

  /* All courses: one row per course. One course picked: one row per batch. */
  const byCourse = course === "All";
  const breakdown = useMemo(() => {
    const key = byCourse ? "course" : "batch";
    return (byCourse ? COURSES : BATCHES)
      .filter((name) => scoped.some((r) => r[key] === name))
      .map((name) => ({
        name,
        value: round1(rate(scoped.filter((r) => r[key] === name))),
      }));
  }, [scoped, byCourse]);

  return (
    <div className="attendance-page">
      <div className="attendance-container">
        <header className="att-page-header">
          <div className="att-title-row">
            <span className="att-title-icon" aria-hidden="true">
              <CalendarCheck size={34} strokeWidth={1.8} />
            </span>
            <div className="att-title-text">
              <h1>Attendance</h1>
              <p>Track attendance by month, course and class.</p>
            </div>
          </div>

          <div className="att-header-filters">
            <Dropdown
              label="Batch"
              value={batch}
              options={BATCH_OPTIONS}
              onChange={setBatch}
            />
            <Dropdown
              label="Course"
              value={course}
              options={COURSE_OPTIONS}
              onChange={setCourse}
            />
          </div>
        </header>

        <SummaryCards overall={overall} trend={trend} totals={totals} />

        <div className="att-grid">
          <OverviewChart monthly={monthly} />
          <Breakdown
            title={byCourse ? "Course-wise Attendance" : "Batch-wise Attendance"}
            rows={breakdown}
          />
        </div>

        {/* remounts when a filter changes, so its own filters start fresh */}
        <RecordsTable key={`${batch}-${course}`} list={scoped} />
      </div>
    </div>
  );
}

export default Attendance;