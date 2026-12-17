import { useCallback, useState } from "react";

/* ---------------------------------------------------------
   ONE PLACE FOR ADMIN DATA
   Every admin page reads and writes through loadList /
   saveList. Today they use localStorage; to connect your
   backend, replace the bodies of these two functions with
   API calls. Nothing else has to change.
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
    /* storage full or blocked: the page keeps working in memory */
  }
}

/* useState that also saves every change */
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
export const seedBatches = Object.entries(COURSE_BATCHES).flatMap(
  ([course, batches]) =>
    batches.map((batch, index) => ({
      id: `${course}-${index + 1}`,
      name: batch,
      batch,
      course,
      status: "Active",
    }))
);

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
--------------------------------------------------------- */

export const seedFees = [
  { id: "STU001", student: "Rahul Sharma", course: "Btech", batch: "Btech-01", total: 120000, dueDate: dayOffset(12), history: [{ date: dayOffset(-60), amount: 60000, mode: "UPI" }, { date: dayOffset(-20), amount: 30000, mode: "Card" }] },
  { id: "STU002", student: "Priya Varma", course: "Bcs", batch: "Bcs-01", total: 60000, dueDate: dayOffset(-5), history: [{ date: dayOffset(-70), amount: 20000, mode: "Cash" }] },
  { id: "STU003", student: "Riya Singh", course: "Btech", batch: "Btech-01", total: 120000, dueDate: dayOffset(20), history: [{ date: dayOffset(-45), amount: 120000, mode: "Bank transfer" }] },
  { id: "STU004", student: "Neha Patel", course: "Bcs", batch: "Bcs-01", total: 60000, dueDate: dayOffset(7), history: [{ date: dayOffset(-30), amount: 30000, mode: "UPI" }] },
  { id: "STU005", student: "Amit Gupta", course: "Btech", batch: "Btech-02", total: 120000, dueDate: dayOffset(-12), history: [] },
  { id: "STU006", student: "Rohit Kumar", course: "Bcs", batch: "Bcs-02", total: 60000, dueDate: dayOffset(15), history: [{ date: dayOffset(-10), amount: 60000, mode: "UPI" }] },
  { id: "STU007", student: "Rohit Kangne", course: "BCA", batch: "BCA-01", total: 55000, dueDate: dayOffset(4), history: [{ date: dayOffset(-25), amount: 25000, mode: "Cash" }] },
  { id: "STU008", student: "Anjali Kumar", course: "MCA", batch: "MCA-01", total: 80000, dueDate: dayOffset(30), history: [] },
  { id: "STU009", student: "Vikas Gupta", course: "Bcom", batch: "Bcom-01", total: 40000, dueDate: dayOffset(-2), history: [{ date: dayOffset(-40), amount: 10000, mode: "Cash" }] },
  { id: "STU010", student: "Sachin Mehta", course: "BCA", batch: "BCA-01", total: 55000, dueDate: dayOffset(9), history: [{ date: dayOffset(-15), amount: 55000, mode: "Card" }] },
];

/* ---------------------------------------------------------
   ASSIGNMENTS
   Every assignment keeps one entry per student. A submitted
   or reviewed entry has a submittedOn date (and fileUrl once
   your backend stores the uploaded file).
--------------------------------------------------------- */

export const ASSIGNMENT_STUDENTS = ["Rahul Sharma", "Priya Varma", "Riya Singh", "Neha Patel", "Amit Gupta", "Rohit Kumar", "Anjali Kumar", "Vikas Gupta"];

/* "S" submitted, "R" reviewed, "P" pending, one letter per student */
export const makeEntries = (pattern) =>
  ASSIGNMENT_STUDENTS.map((name, i) => {
    const code = pattern[i] || "P";
    const status = code === "S" ? "Submitted" : code === "R" ? "Reviewed" : "Pending";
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

/* every submitted / reviewed entry of every assignment, newest first */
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
  return rows.sort((x, y) => y.date.localeCompare(x.date) || x.key.localeCompare(y.key));
}

/* ---------------------------------------------------------
   ACTIVITY LOG
   Each record has a real timestamp (`at`). logActivity() is
   called by the pages when something happens.
--------------------------------------------------------- */

const stamp = (daysAgo, hour, minute) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() > Date.now()) return new Date(Date.now() - (minute + 1) * 60000).toISOString();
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

/* range: "today" | "yesterday" | "week" (today and the 6 days before) */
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
   Partial, case-insensitive match on the main fields.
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
<<<<<<< HEAD
export const COURSE_COLORS = [
  "#ff8b24",
  "#4caf50",
  "#2196f3",
  "#9c27b0",
  "#f44336",
  "#009688",
=======
/* ---------------------------------------------------------
   BATCHES
   Course names match COURSE_BATCHES so Students, Courses,
   Fees and Batches all use the same names.
--------------------------------------------------------- */
export const seedBatches = [
  { id: 1, name: "BCA-01",   code: "BCA-01",   course: "BCA",   students: 32, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active",   color: "#ff6a00" },
  { id: 2, name: "Btech-01", code: "BT-01",    course: "Btech", students: 28, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active",   color: "#1f7cf5" },
  { id: 3, name: "Btech-02", code: "BT-02",    course: "Btech", students: 26, timing: "11:30 AM - 01:30 PM", days: "Mon - Fri", status: "Active",   color: "#a64dff" },
  { id: 4, name: "Bcs-01",   code: "BCS-01",   course: "Bcs",   students: 24, timing: "09:00 AM - 11:00 AM", days: "Mon - Fri", status: "Active",   color: "#12994a" },
  { id: 5, name: "Bcs-02",   code: "BCS-02",   course: "Bcs",   students: 22, timing: "11:30 AM - 01:30 PM", days: "Mon - Fri", status: "Active",   color: "#f5c400" },
  { id: 6, name: "Bcom-01",  code: "BCOM-01",  course: "Bcom",  students: 22, timing: "02:00 PM - 04:00 PM", days: "Mon - Fri", status: "Active",   color: "#8a3ffc" },
  { id: 7, name: "MCA-01",   code: "MCA-01",   course: "MCA",   students: 18, timing: "09:00 AM - 12:00 PM", days: "Sat - Sun", status: "Inactive", color: "#1f7cf5" },
>>>>>>> 16aa40b231f2202902d3f866aa50e612082cb218
];