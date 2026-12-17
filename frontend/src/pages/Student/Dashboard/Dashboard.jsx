
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Code,
  Database,
  FileText,
  Globe,
  Megaphone,
  MapPin,
  Palette,
  Presentation,
  ShieldCheck,
  Terminal,
  User,
  IndianRupee,
  Video,
} from "lucide-react";

import { getSession } from "../../../services/authService";
import "./Dashboard.css";

/* =========================================
   DATA
========================================= */

const pad = (n) => String(n).padStart(2, "0");

const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const classes = [
  {
    id: 1,
    name: "Full Stack Development",
    batch: "Batch A",
    teacher: "Omkar Patil",
    time: "10:00 AM - 11:00 AM",
    place: "Lab 1 · Class 10",
    status: "Live",
    icon: "code",
    link: "https://meet.google.com/ibc-vbdi-cfv",
  },
  {
    id: 2,
    name: "Java Programming",
    batch: "Batch B",
    teacher: "Sneha Deshmukh",
    time: "11:00 AM - 12:00 PM",
    place: "Lab 2 · Class 16",
    status: "Ongoing",
    icon: "code",
    link: "https://meet.google.com/gdv-hdbh-vgb",
  },
  {
    id: 3,
    name: "Database Management",
    batch: "Batch A",
    teacher: "Rahul Joshi",
    time: "02:00 PM - 03:00 PM",
    place: "Room 204 · Class 12",
    status: "Live",
    icon: "database",
    link: "https://meet.google.com/ivq-fghj-vgb",
  },
  {
    id: 4,
    name: "CSS",
    batch: "Batch C",
    teacher: "Meera Kulkarni",
    time: "04:00 PM - 05:00 PM",
    place: "Room 204 · Class 12",
    status: "Live",
    icon: "style",
    link: "https://meet.google.com/abc-defg-hij",
  },
  {
    id: 5,
    name: "Web Technology",
    batch: "Batch C",
    teacher: "Rahul Joshi",
    time: "02:00 PM - 03:00 PM",
    place: "Room 204 · Class 12",
    status: "Ongoing",
    icon: "web",
    link: "https://zoom.us/j/123456789",
  },
  {
    id: 6,
    name: "Python Programming",
    batch: "Batch B",
    teacher: "Amit Desai",
    time: "04:00 PM - 05:00 PM",
    place: "Lab 2 · Class 11",
    status: "Ongoing",
    icon: "python",
    link: "https://meet.google.com/klm-nopq-rst",
  },
  {
    id: 7,
    name: "Software Testing",
    batch: "Batch A",
    teacher: "Neha Kulkarni",
    time: "10:00 AM - 11:00 AM",
    place: "Lab 1 · Class 12",
    status: "Completed",
    icon: "shield",
    link: "",
  },
  {
    id: 8,
    name: "Full Stack Development",
    batch: "Batch A",
    teacher: "Omkar Patil",
    time: "02:00 PM - 03:00 PM",
    place: "Lab 2 · Class 12",
    status: "Completed",
    icon: "code",
    link: "",
  },
];

const attendance = {
  attended: 35,
  total: 40,
};

const notifications = [
  {
    id: 1,
    type: "Assignment",
    title: "New Assignment Added",
    sub: "Maths Assignment 3",
    time: "Today, 10:24 AM",
  },
  {
    id: 2,
    type: "Material",
    title: "Study Material Added",
    sub: "Python Module 3 uploaded",
    time: "Yesterday, 2:12 PM",
  },
  {
    id: 3,
    type: "Fee",
    title: "Fee Reminder",
    sub: "Fee due on 20 Oct 2026",
    time: "Yesterday, 11:30 AM",
  },
  {
    id: 4,
    type: "Announcement",
    title: "Announcement",
    sub: "Class open in 10 min",
    time: "8 Oct, 9:00 AM",
  },
];

const assignments = [
  {
    id: 1,
    title: "Quadratics Practice",
    sub: "Mathematics · Batch A",
    due: dayOffset(2),
    status: "Pending",
  },
  {
    id: 2,
    title: "Essay: Tomorrow",
    sub: "English · Batch A",
    due: dayOffset(1),
    status: "Submitted",
  },
  {
    id: 3,
    title: "Motion Worksheet 3",
    sub: "Physics · Batch B",
    due: dayOffset(5),
    status: "Graded",
  },
];

const materials = [
  {
    id: 1,
    title: "Algebra Formula Sheet",
    meta: "PDF · 2.4 MB",
    type: "PDF",
  },
  {
    id: 2,
    title: "Newton's Laws",
    meta: "Video · 15 min",
    type: "Video",
  },
  {
    id: 3,
    title: "Essay Writing Guide",
    meta: "PDF · 1.1 MB",
    type: "PDF",
  },
];

const stats = [
  {
    key: "classes",
    label: "Total Classes",
    Icon: Video,
    tone: "green",
    path: "/student/my-batch",
  },
  {
    key: "notifications",
    label: "Unread Notifications",
    Icon: Bell,
    tone: "blue",
    path: "/student/notifications",
  },
  {
    key: "assignments",
    label: "Pending Assignment",
    Icon: ClipboardList,
    tone: "orange",
    path: "/student/assignments",
  },
  {
    key: "materials",
    label: "Study Material",
    Icon: BookOpen,
    tone: "purple",
    path: "/student/study-material",
  },
];

/* =========================================
   HELPERS
========================================= */

const CLASS_ICONS = {
  code: Code,
  web: Globe,
  database: Database,
  style: Palette,
  python: Terminal,
  shield: ShieldCheck,
};

const NOTE_ICONS = {
  Assignment: ClipboardList,
  Material: FileText,
  Fee: IndianRupee,
  Announcement: Megaphone,
};

const percentOf = (part, whole) =>
  whole ? Math.round((part / whole) * 100) : 0;

const formatDue = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });

const joinClass = (link) => {
  if (!/^https?:\/\//i.test(link)) return;

  window.open(link, "_blank", "noopener,noreferrer");
};

const STATUS_CLASS = {
  Pending: "warn",
  Submitted: "info",
  Graded: "good",
};

/* =========================================
   WELCOME
========================================= */

function Welcome({ name }) {
  return (
    <section className="sdb-welcome" aria-label="Welcome">
      <div className="sdb-welcome-text">
        <h1>
          Welcome back,
          <br />
          {name}! <span aria-hidden="true">👋</span>
        </h1>

        <p>
          Keep learning, keep growing. Your future is built by what you do
          today.
        </p>
      </div>

      <div className="sdb-welcome-art" aria-hidden="true">
        <svg viewBox="0 0 120 90" width="120" height="90">
          <rect x="10" y="8" width="100" height="62" rx="6" fill="#ff8b22" />
          <rect x="16" y="14" width="88" height="50" rx="3" fill="#ffd2a8" />
          <rect x="50" y="70" width="20" height="10" fill="#ff8b22" />
          <rect
            x="34"
            y="80"
            width="52"
            height="5"
            rx="2.5"
            fill="#ff8b22"
          />
        </svg>

        <span className="sdb-motto">
          Learn
          <br />
          Grow
          <br />
          Succeed
        </span>
      </div>
    </section>
  );
}

/* =========================================
   STAT TILES
========================================= */

function StatTiles({ values }) {
  const navigate = useNavigate();

  return (
    <section className="sdb-stats" aria-label="Your summary">
      {stats.map(({ key, label, Icon, tone, path }) => (
        <button
          key={key}
          type="button"
          className="sdb-stat"
          onClick={() => navigate(path)}
        >
          <span className={`sdb-stat-icon tone-${tone}`} aria-hidden="true">
            <Icon size={18} />
          </span>

          <span className="sdb-stat-label">{label}</span>
          <strong>{values[key]}</strong>
        </button>
      ))}
    </section>
  );
}

/* =========================================
   CLASS CARD
========================================= */

function ClassCard({ item }) {
  const navigate = useNavigate();

  const Icon = CLASS_ICONS[item.icon] || BookOpen;
  const done = item.status === "Completed";

  return (
    <li className="sdb-class">
      <div className="sdb-class-top">
        <span className="sdb-class-icon" aria-hidden="true">
          <Icon size={17} />
        </span>

        <div className="sdb-class-title">
          <strong>{item.name}</strong>
          <span className="sdb-tag">{item.batch}</span>
        </div>
      </div>

      <p className="sdb-class-meta">
        <User size={13} aria-hidden="true" /> {item.teacher}
      </p>

      <p className="sdb-class-meta">
        <Clock size={13} aria-hidden="true" /> {item.time}
      </p>

      <p className="sdb-class-meta">
        <MapPin size={13} aria-hidden="true" /> {item.place}
      </p>

      <div className="sdb-class-foot">
        <span className={`sdb-live sdb-live-${item.status.toLowerCase()}`}>
          <i aria-hidden="true" />
          {item.status}
        </span>

        {done ? (
          <button
            type="button"
            className="sdb-join sdb-join-review"
            onClick={() => navigate("/student/study-material")}
            aria-label={`Review ${item.name}`}
          >
            Review
          </button>
        ) : (
          <button
            type="button"
            className={`sdb-join ${
              item.status === "Live"
                ? "sdb-join-live"
                : "sdb-join-ongoing"
            }`}
            onClick={() => joinClass(item.link)}
            aria-label={`Join ${item.name}`}
          >
            Join
          </button>
        )}
      </div>
    </li>
  );
}

/* =========================================
   ATTENDANCE
========================================= */

function AttendanceCard() {
  const pct = percentOf(attendance.attended, attendance.total);
  const absent = attendance.total - attendance.attended;

  const size = 96;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);

  return (
    <section className="sdb-card" aria-labelledby="sdb-att">
      <div className="sdb-card-head">
        <h2 id="sdb-att">Attendance</h2>
      </div>

      <div
        className="sdb-donut"
        role="img"
        aria-label={`${pct}% attendance`}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            fill="none"
            className="sdb-donut-track"
          />

          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="sdb-donut-value"
          />
        </svg>

        <strong>{pct}%</strong>
      </div>

      <p className="sdb-legend">
        <span>
          <i className="sdb-dot-present" aria-hidden="true" />
          Present
        </span>

        <span>
          <i className="sdb-dot-absent" aria-hidden="true" />
          Absent ({absent})
        </span>
      </p>

      <div className="sdb-attended">
        <span>Classes attended</span>
        <strong>
          {attendance.attended} / {attendance.total}
        </strong>
      </div>

      <div
        className="sdb-bar"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Classes attended"
      >
        <div
          className="sdb-bar-fill"
          style={{ width: `${pct}%` }}
        />
      </div>
    </section>
  );
}

/* =========================================
   NOTIFICATIONS
========================================= */

function NotificationsCard() {
  const navigate = useNavigate();

  return (
    <section className="sdb-card" aria-labelledby="sdb-notes">
      <div className="sdb-card-head">
        <h2 id="sdb-notes">Notifications</h2>

        <button
          type="button"
          className="sdb-link"
          onClick={() => navigate("/student/notifications")}
        >
          All <ArrowRight size={12} aria-hidden="true" />
        </button>
      </div>

      <ul className="sdb-list">
        {notifications.map((n) => {
          const Icon = NOTE_ICONS[n.type] || Bell;

          return (
            <li key={n.id}>
              <span className="sdb-list-icon" aria-hidden="true">
                <Icon size={15} />
              </span>

              <span className="sdb-list-text">
                <strong>{n.title}</strong>
                <small>{n.sub}</small>
                <small>{n.time}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* =========================================
   ASSIGNMENTS
========================================= */

function AssignmentsCard() {
  const navigate = useNavigate();

  return (
    <section className="sdb-card" aria-labelledby="sdb-asg">
      <div className="sdb-card-head">
        <h2 id="sdb-asg">Assignment status</h2>

        <button
          type="button"
          className="sdb-link"
          onClick={() => navigate("/student/assignments")}
        >
          ALL <ArrowRight size={12} aria-hidden="true" />
        </button>
      </div>

      <ul className="sdb-list">
        {assignments.map((a) => (
          <li key={a.id}>
            <span className="sdb-list-icon" aria-hidden="true">
              <ClipboardList size={15} />
            </span>

            <span className="sdb-list-text">
              <strong>{a.title}</strong>
              <small>{a.sub}</small>
              <small>Due {formatDue(a.due)}</small>
            </span>

            <span className={`sdb-pill sdb-pill-${STATUS_CLASS[a.status]}`}>
              {a.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* =========================================
   STUDY MATERIALS
========================================= */

function MaterialsCard() {
  const navigate = useNavigate();

  return (
    <section className="sdb-card" aria-labelledby="sdb-mat">
      <div className="sdb-card-head">
        <h2 id="sdb-mat">My Study Materials</h2>

        <button
          type="button"
          className="sdb-link"
          onClick={() => navigate("/student/study-material")}
        >
          ALL <ArrowRight size={12} aria-hidden="true" />
        </button>
      </div>

      <ul className="sdb-list">
        {materials.map((m) => (
          <li key={m.id}>
            <span className="sdb-list-icon" aria-hidden="true">
              {m.type === "Video" ? (
                <Presentation size={15} />
              ) : (
                <FileText size={15} />
              )}
            </span>

            <span className="sdb-list-text">
              <strong>{m.title}</strong>
              <small>{m.meta}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* =========================================
   ACTIVE CALENDAR
========================================= */

function CalendarCard({ nextClass }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const label = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const isSameDate = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const changeMonth = (offset) => {
    setCurrentDate(new Date(year, month + offset, 1));
  };

  const selectedLabel = selectedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="sdb-card" aria-labelledby="sdb-cal">
      <div className="sdb-card-head">
        <h2 id="sdb-cal">Active Calendar</h2>

        <div className="sdb-nav">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <p className="sdb-cal-month">{label}</p>

      <div className="sdb-cal-grid" role="grid" aria-label={label}>
        {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
          <span key={i} className="sdb-cal-wd">
            {day}
          </span>
        ))}

        {Array.from({ length: cells }, (_, i) => {
          const day = i - firstDay + 1;

          if (day < 1 || day > daysInMonth) {
            return <span key={i} />;
          }

          const date = new Date(year, month, day);
          const isToday = isSameDate(date, today);
          const isSelected = isSameDate(date, selectedDate);

          return (
            <button
              key={i}
              type="button"
              className={[
                "sdb-cal-day",
                isToday ? "is-today" : "",
                isSelected ? "is-selected" : "",
              ].join(" ")}
              onClick={() => setSelectedDate(date)}
              aria-pressed={isSelected}
              aria-label={date.toDateString()}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="sdb-next">
        <strong>Selected Date: {selectedLabel}</strong>

        <small>
          {isSameDate(selectedDate, today)
            ? "Today"
            : "You selected this date"}
        </small>
      </div>

      {nextClass && (
        <div className="sdb-next">
          <strong>
            {nextClass.name} · {nextClass.batch}
          </strong>

          <small>
            Today, {nextClass.time.split(" - ")[0]} ·{" "}
            {nextClass.place.split(" · ")[0]}
          </small>
        </div>
      )}
    </section>
  );
}

/* =========================================
   MAIN DASHBOARD
========================================= */

function Dashboard() {
  const navigate = useNavigate();

  const firstName = (getSession()?.name || "Student").split(" ")[0];

  const pending = assignments.filter(
    (a) => a.status === "Pending"
  ).length;

  const nextClass =
    classes.find((c) => c.status !== "Completed") || null;

  const values = {
    classes: String(classes.length).padStart(2, "0"),
    notifications: String(notifications.length).padStart(2, "0"),
    assignments: String(pending).padStart(2, "0"),
    materials: String(materials.length).padStart(2, "0"),
  };

  return (
    <div className="sdb-page">
      <div className="sdb-container">
        <div className="sdb-top">
          <Welcome name={firstName} />
          <StatTiles values={values} />
        </div>

        <section
          className="sdb-card sdb-classes"
          aria-labelledby="sdb-classes"
        >
          <div className="sdb-card-head">
            <div>
              <h2 id="sdb-classes">My Classes</h2>
              <p className="sdb-sub">
                Your assigned classes and batches
              </p>
            </div>

            <button
              type="button"
              className="sdb-link"
              onClick={() => navigate("/student/my-batch")}
            >
              View all <ArrowRight size={12} aria-hidden="true" />
            </button>
          </div>

          <ul className="sdb-class-grid">
            {classes.map((c) => (
              <ClassCard key={c.id} item={c} />
            ))}
          </ul>
        </section>

        <div className="sdb-bottom">
          <AttendanceCard />
          <NotificationsCard />
          <AssignmentsCard />
          <MaterialsCard />
          <CalendarCard nextClass={nextClass} />
        </div>

        <div className="sdb-footer-banner">
          <span>
            <CircleCheck size={16} aria-hidden="true" />
            Institute-managed classes and batches. Keep attending and stay
            consistent.
          </span>

          <em>
            <CalendarDays size={14} aria-hidden="true" />
            Learn · Grow · Succeed
          </em>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
