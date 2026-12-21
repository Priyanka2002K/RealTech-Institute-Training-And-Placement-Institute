import { useCallback, useState } from "react";

/* ---------------------------------------------------------
   ONE PLACE FOR ADMIN DATA
--------------------------------------------------------- */

const PREFIX = "realtech_admin_";
const pad = (n) => String(n).padStart(2, "0");

export const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const isoDaysAgo = (days) => dayOffset(-days);

export function loadList(key, seed) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) {
      const value = JSON.parse(raw);
      if (Array.isArray(value)) return value;
    }
  } catch {
    /* fall through to the seed data */
  }
  return seed;
}

export function saveList(key, list) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(list));
  } catch {
    /* storage full or blocked */
  }
}

export function useStoredList(key, seed) {
  const [list, setList] = useState(() => loadList(key, seed));

  const update = useCallback(
    (next) => {
      setList((prev) => {
        const value = typeof next === "function" ? next(prev) : next;
        saveList(key, value);
        return value;
      });
    },
    [key]
  );

  return [list, update];
}

/* ---------------------------------------------------------
   STUDENTS
--------------------------------------------------------- */

export const COURSE_BATCHES = {
  Btech: ["Btech-01", "Btech-02"],
  Bcs: ["Bcs-01", "Bcs-02"],
  BCA: ["BCA-01"],
  MCA: ["MCA-01"],
  Bcom: ["Bcom-01"],
};

const seedStudentsBase = [
  { id: "STU001", name: "Rahul Sharma", email: "rahul@123.com", phone: "6745364532", course: "Btech", batch: "Btech-01", joiningDate: isoDaysAgo(0), status: "Active" },
  { id: "STU002", name: "Priya Varma", email: "priya@123.com", phone: "5364536456", course: "Bcs", batch: "Bcs-01", joiningDate: isoDaysAgo(0), status: "Active" },
  { id: "STU003", name: "Riya Singh", email: "riya@123.com", phone: "5364536457", course: "Btech", batch: "Btech-01", joiningDate: "2026-07-24", status: "Active" },
  { id: "STU004", name: "Neha Patel", email: "neha@123.com", phone: "5364536457", course: "Bcs", batch: "Bcs-01", joiningDate: "2026-05-20", status: "Active" },
  { id: "STU005", name: "Amit Gupta", email: "amit@123.com", phone: "5364536457", course: "Btech", batch: "Btech-02", joiningDate: "2026-04-28", status: "Active" },
  { id: "STU006", name: "Rohit Kumar", email: "rohit@123.com", phone: "5364536457", course: "Bcs", batch: "Bcs-02", joiningDate: "2026-07-20", status: "Active" },
  { id: "STU007", name: "Rohit Kangne", email: "sneha@123.com", phone: "5364536457", course: "Btech", batch: "Btech-02", joiningDate: "2026-07-25", status: "Active" },
  { id: "STU008", name: "Anjali Kumar", email: "anjali@123.com", phone: "5364536457", course: "Bcs", batch: "Bcs-02", joiningDate: "2026-03-10", status: "Inactive" },
  { id: "STU009", name: "Vikas Gupta", email: "vikas@123.com", phone: "5364536457", course: "Btech", batch: "Btech-02", joiningDate: "2026-09-14", status: "Active" },
  { id: "STU010", name: "Sachin Mehta", email: "sachin@123.com", phone: "5364536457", course: "Btech", batch: "Btech-02", joiningDate: "2026-09-23", status: "Active" },
];

const FIRST_NAMES = ["Aarav", "Diya", "Kabir", "Meera", "Ishaan", "Sneha", "Arjun", "Pooja", "Yash", "Nisha", "Varun", "Tanvi"];
const LAST_NAMES = ["Joshi", "Patil", "Deshmukh", "Kulkarni", "Shinde", "More", "Jadhav"];
const COURSE_NAMES = Object.keys(COURSE_BATCHES);

const generatedStudents = Array.from({ length: 38 }, (_, i) => {
  const course = COURSE_NAMES[i % COURSE_NAMES.length];
  const batches = COURSE_BATCHES[course];
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last = LAST_NAMES[i % LAST_NAMES.length];

  return {
    id: `STU${String(11 + i).padStart(3, "0")}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@123.com`.toLowerCase(),
    phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`,
    course,
    batch: batches[i % batches.length],
    joiningDate: isoDaysAgo(30 + i * 6),
    status: i % 8 === 3 ? "Inactive" : "Active",
  };
});

export const seedStudents = [...seedStudentsBase, ...generatedStudents];

/* ---------------------------------------------------------
   COURSES
--------------------------------------------------------- */

export const seedCourses = [
  { id: "CRS001", name: "Btech", code: "BTECH", duration: "4 years", fee: 120000, batches: 2, students: 28, status: "Active", description: "Four-year engineering degree programme with lab work." },
  { id: "CRS002", name: "Bcs", code: "BCS", duration: "3 years", fee: 60000, batches: 2, students: 24, status: "Active", description: "Bachelor of Computer Science covering core CS subjects." },
  { id: "CRS003", name: "BCA", code: "BCA", duration: "3 years", fee: 55000, batches: 1, students: 32, status: "Active", description: "Bachelor of Computer Applications for application development." },
  { id: "CRS004", name: "MCA", code: "MCA", duration: "2 years", fee: 80000, batches: 1, students: 18, status: "Active", description: "Master of Computer Applications with project work." },
  { id: "CRS005", name: "Bcom", code: "BCOM", duration: "3 years", fee: 40000, batches: 1, students: 22, status: "Inactive", description: "Bachelor of Commerce with accounting and finance." },
  { id: "CRS006", name: "Python Full Stack", code: "PYFS", duration: "6 months", fee: 25000, batches: 2, students: 40, status: "Active", description: "Python, Django and React from basics to deployment." },
  { id: "CRS007", name: "Web Development", code: "WEBD", duration: "5 months", fee: 20000, batches: 2, students: 36, status: "Active", description: "HTML, CSS, JavaScript and modern front-end tooling." },
  { id: "CRS008", name: "Data Analytics", code: "DATA", duration: "4 months", fee: 22000, batches: 1, students: 20, status: "Active", description: "Excel, SQL and Power BI for business analysis." },
  { id: "CRS009", name: "AI & Machine Learning", code: "AIML", duration: "8 months", fee: 45000, batches: 1, students: 16, status: "Active", description: "Machine learning foundations and applied AI projects." },
];

/* ---------------------------------------------------------
   FEES
   Seed fee records are built from seedStudents, so the
   course, batch and total always match the student list.
--------------------------------------------------------- */

export const courseFee = (course) =>
  loadList("courses", seedCourses).find((c) => c.name === course)?.fee ?? 0;

export const feeRecordFor = (student, history = [], dueDate = dayOffset(30)) => ({
  id: student.id,
  student: student.name,
  course: student.course,
  batch: student.batch,
  total: courseFee(student.course),
  dueDate,
  history,
});

const pay = (daysAgo, amount, mode) => ({ date: dayOffset(-daysAgo), amount, mode });

const SEED_FEE_DETAILS = {
  STU001: { due: 12, history: [pay(60, 60000, "UPI"), pay(20, 30000, "Card")] },
  STU002: { due: -5, history: [pay(70, 20000, "Cash")] },
  STU003: { due: 20, history: [pay(45, 120000, "Bank transfer")] },
  STU004: { due: 7, history: [pay(30, 30000, "UPI")] },
  STU005: { due: -12, history: [] },
  STU006: { due: 15, history: [pay(10, 60000, "UPI")] },
  STU007: { due: 4, history: [pay(25, 25000, "Cash")] },
  STU008: { due: 30, history: [] },
  STU009: { due: -2, history: [pay(40, 10000, "Cash")] },
  STU010: { due: 9, history: [pay(15, 120000, "Card")] },
};

const PAY_MODES = ["UPI", "Cash", "Card", "Bank transfer"];

export const seedFees = seedStudents.map((s, i) => {
  const detail = SEED_FEE_DETAILS[s.id];
  if (detail) return feeRecordFor(s, detail.history, dayOffset(detail.due));

  const total = courseFee(s.course);
  const kind = i % 4;
  const history =
    kind === 0
      ? [pay(20 + i, total, PAY_MODES[i % 4])]
      : kind === 1
        ? [pay(15 + i, Math.round(total / 2 / 1000) * 1000, PAY_MODES[(i + 1) % 4])]
        : kind === 2
          ? []
          : [pay(10 + i, Math.round(total / 4 / 1000) * 1000, "UPI")];
  return feeRecordFor(s, history, dayOffset((i % 5) * 7 - 10));
});

/* ---------------------------------------------------------
   ASSIGNMENTS
--------------------------------------------------------- */

export const ASSIGNMENT_STUDENTS = [
  "Rahul Sharma",
  "Priya Varma",
  "Riya Singh",
  "Neha Patel",
  "Amit Gupta",
  "Rohit Kumar",
  "Anjali Kumar",
  "Vikas Gupta",
];

export const makeEntries = (pattern) =>
  ASSIGNMENT_STUDENTS.map((name, i) => {
    const code = pattern[i] || "P";
    const status =
      code === "S" ? "Submitted" : code === "R" ? "Reviewed" : "Pending";

    return {
      name,
      status,
      submittedOn: status === "Pending" ? null : dayOffset(-((i * 2) % 6)),
    };
  });

export const seedAssignments = [
  { id: "AS001", title: "HTML Basics", course: "Web Development", batch: "Batch 01", dueDate: dayOffset(3), maxMarks: 20, status: "Active", description: "Build a personal profile page using semantic HTML.", entries: makeEntries("SSRRSPPP") },
  { id: "AS002", title: "Python Project", course: "Python", batch: "Batch 01", dueDate: dayOffset(6), maxMarks: 50, status: "Active", description: "Create a command line expense tracker in Python.", entries: makeEntries("SRPPPPPP") },
  { id: "AS003", title: "Database Design", course: "DBMS", batch: "Batch 02", dueDate: dayOffset(1), maxMarks: 30, status: "Active", description: "Design an ER diagram and tables for a library system.", entries: makeEntries("SSSRRPPP") },
  { id: "AS004", title: "Java Program", course: "Java", batch: "Batch 03", dueDate: dayOffset(-4), maxMarks: 25, status: "Closed", description: "Write a Java program that uses inheritance and interfaces.", entries: makeEntries("RRRRRRSP") },
  { id: "AS005", title: "Linear Regression", course: "AI & ML", batch: "Batch 02", dueDate: dayOffset(10), maxMarks: 40, status: "Draft", description: "Fit a linear regression model on the housing dataset.", entries: makeEntries("") },
  { id: "AS006", title: "CSS Layouts", course: "Web Development", batch: "Batch 02", dueDate: dayOffset(-9), maxMarks: 20, status: "Closed", description: "Recreate a landing page with flexbox and grid.", entries: makeEntries("RRRRRRRR") },
  { id: "AS007", title: "Loops and Functions", course: "Python", batch: "Batch 03", dueDate: dayOffset(8), maxMarks: 15, status: "Active", description: "Solve ten practice problems on loops and functions.", entries: makeEntries("SPPPPPPP") },
];

export function flattenSubmissions(assignments) {
  const rows = [];

  assignments.forEach((a) =>
    a.entries.forEach((e) => {
      if (e.status === "Pending") return;

      rows.push({
        key: `${a.id}-${e.name}`,
        assignmentId: a.id,
        student: e.name,
        title: a.title,
        course: a.course,
        batch: a.batch,
        date: e.submittedOn || a.dueDate,
        status: e.status,
      });
    })
  );

  return rows.sort(
    (x, y) => y.date.localeCompare(x.date) || x.key.localeCompare(y.key)
  );
}

/* ---------------------------------------------------------
   ACTIVITY LOG
--------------------------------------------------------- */

const stamp = (daysAgo, hour, minute) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);

  if (d.getTime() > Date.now()) {
    return new Date(Date.now() - (minute + 1) * 60000).toISOString();
  }

  return d.toISOString();
};

export const seedActivities = [
  { id: 1, type: "student", title: "New student added", sub: "Rohit Sharma – BCA-01", at: stamp(0, 10, 24) },
  { id: 2, type: "batch", title: "Batch created", sub: "BCA - Batch 02", at: stamp(0, 9, 45) },
  { id: 3, type: "assignment", title: "Assignment submitted", sub: "Neha Singh – Web Development", at: stamp(0, 9, 12) },
  { id: 4, type: "fee", title: "Fee payment received", sub: "Amit Kumar – ₹15,000", at: stamp(1, 16, 32) },
  { id: 5, type: "course", title: "New course added", sub: "Python Full Stack", at: stamp(1, 11, 20) },
  { id: 6, type: "assignment", title: "Assignment submitted", sub: "Priya Varma – Python Project", at: stamp(2, 14, 5) },
  { id: 7, type: "student", title: "New student added", sub: "Kabir Joshi – Btech-02", at: stamp(3, 12, 40) },
  { id: 8, type: "fee", title: "Fee payment received", sub: "Riya Singh – ₹30,000", at: stamp(5, 10, 15) },
  { id: 9, type: "batch", title: "Batch created", sub: "B.Tech - Batch 02", at: stamp(9, 15, 30) },
];

export const loadActivities = () => loadList("activities", seedActivities);

export function logActivity({ type, title, sub }) {
  const entry = {
    id: `${Date.now()}-${Math.round(Math.random() * 1e5)}`,
    type,
    title,
    sub,
    at: new Date().toISOString(),
  };

  saveList("activities", [entry, ...loadActivities()].slice(0, 300));
}

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export function activityInRange(iso, range) {
  const t = new Date(iso).getTime();
  const today = startOfDay(new Date());

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);

  if (range === "today") return t >= today.getTime() && t < tomorrow.getTime();
  if (range === "yesterday") return t >= yesterday.getTime() && t < today.getTime();

  return t >= weekStart.getTime() && t < tomorrow.getTime();
}

/* ---------------------------------------------------------
   SEARCH ACROSS STUDENTS, COURSES AND FEES
--------------------------------------------------------- */

const has = (q, ...fields) =>
  fields.some((f) => String(f ?? "").toLowerCase().includes(q));

export function searchAll(raw) {
  const q = String(raw || "").trim().toLowerCase();

  if (!q) return { students: [], courses: [], fees: [] };

  return {
    students: loadList("students", seedStudents).filter((s) =>
      has(q, s.name, s.id, s.email, s.phone, s.course, s.batch)
    ),
    courses: loadList("courses", seedCourses).filter((c) =>
      has(q, c.name, c.code, c.id, c.duration)
    ),
    fees: loadList("fees", seedFees).filter((r) =>
      has(q, r.student, r.id, r.batch, r.course)
    ),
  };
}

/* ---------------------------------------------------------
   BATCHES
--------------------------------------------------------- */

export const COURSE_COLORS = {
  Btech: "#1f7cf5",
  Bcs: "#12994a",
  BCA: "#ff6a00",
  MCA: "#8a3ffc",
  Bcom: "#8a3ffc",
};

export const seedBatches = [
  { id: 1, name: "BCA-01", code: "BCA-01", course: "BCA", students: 32, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.BCA },
  { id: 2, name: "Btech-01", code: "BT-01", course: "Btech", students: 28, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.Btech },
  { id: 3, name: "Btech-02", code: "BT-02", course: "Btech", students: 26, timing: "11:30 AM - 01:30 PM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.Btech },
  { id: 4, name: "Bcs-01", code: "BCS-01", course: "Bcs", students: 24, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.Bcs },
  { id: 5, name: "Bcs-02", code: "BCS-02", course: "Bcs", students: 22, timing: "11:30 AM - 01:30 PM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.Bcs },
  { id: 6, name: "Bcom-01", code: "BCOM-01", course: "Bcom", students: 22, timing: "02:00 PM - 04:00 PM", days: "Mon - Fri", status: "Active", color: COURSE_COLORS.Bcom },
  { id: 7, name: "MCA-01", code: "MCA-01", course: "MCA", students: 18, timing: "09:00 AM - 12:00 PM", days: "Sat - Sun", status: "Inactive", color: COURSE_COLORS.MCA },
];