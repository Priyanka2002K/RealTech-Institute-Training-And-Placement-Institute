import { useMemo, useState } from "react";
import {
  CalendarCheck,
  ChartColumn,
  ClipboardList,
  Download,
  IndianRupee,
  Users,
} from "lucide-react";

import Dropdown from "../../../components/Common/Dropdown";
import { Bar, BarChart, PageHeader, Tiles } from "../../../components/Common/PageKit";

/* ---------------------------------------------------------
   DATA
   Replace these with your API response (fetch in useEffect).
   Every number on the page is calculated from these lists.
--------------------------------------------------------- */

const MONTHS = [
  { label: "Jun", admissions: 14, collected: 310000, attendance: 81 },
  { label: "Jul", admissions: 22, collected: 420000, attendance: 83 },
  { label: "Aug", admissions: 18, collected: 385000, attendance: 85 },
  { label: "Sep", admissions: 26, collected: 510000, attendance: 82 },
  { label: "Oct", admissions: 31, collected: 560000, attendance: 87 },
  { label: "Nov", admissions: 24, collected: 475000, attendance: 86 },
];

const COURSES = [
  { name: "Btech", students: 28, attendance: 88, feePaid: 74, assignments: 81 },
  { name: "Bcs", students: 24, attendance: 84, feePaid: 69, assignments: 77 },
  { name: "BCA", students: 32, attendance: 91, feePaid: 82, assignments: 88 },
  { name: "MCA", students: 18, attendance: 79, feePaid: 61, assignments: 72 },
  { name: "Bcom", students: 22, attendance: 74, feePaid: 58, assignments: 69 },
  { name: "Python Full Stack", students: 40, attendance: 90, feePaid: 85, assignments: 90 },
  { name: "Web Development", students: 36, attendance: 87, feePaid: 80, assignments: 84 },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const RANGES = [
  { key: 3, label: "Last 3 months" },
  { key: 6, label: "Last 6 months" },
];

const RANGE_OPTIONS = RANGES.map((r) => ({ value: r.key, label: r.label }));

const SORT_OPTIONS = [
  { value: "students", label: "Sort by students" },
  { value: "attendance", label: "Sort by attendance" },
  { value: "feePaid", label: "Sort by fees paid" },
  { value: "assignments", label: "Sort by assignments" },
];

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const lakh = (n) => `₹${(n / 100000).toFixed(1)}L`;
const avg = (list, key) =>
  list.length ? Math.round(list.reduce((s, x) => s + x[key], 0) / list.length) : 0;
const levelFor = (v) => (v >= 85 ? "good" : v >= 75 ? "warn" : "bad");
const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Reports() {
  const [range, setRange] = useState(6);
  const [sortBy, setSortBy] = useState("students");

  const months = useMemo(() => MONTHS.slice(-range), [range]);

  const totals = useMemo(
    () => ({
      admissions: months.reduce((s, m) => s + m.admissions, 0),
      collected: months.reduce((s, m) => s + m.collected, 0),
      attendance: avg(months, "attendance"),
      assignments: avg(COURSES, "assignments"),
    }),
    [months]
  );

  const courses = useMemo(
    () => [...COURSES].sort((a, b) => b[sortBy] - a[sortBy]),
    [sortBy]
  );

  const tiles = [
    { Icon: Users, title: "New Admissions", value: totals.admissions, note: RANGES.find((r) => r.key === range).label },
    { Icon: IndianRupee, title: "Fees Collected", value: inr(totals.collected), note: "Received in this period", tone: "green" },
    { Icon: CalendarCheck, title: "Average Attendance", value: `${totals.attendance}%`, note: "Across all batches", tone: "blue" },
    { Icon: ClipboardList, title: "Assignment Completion", value: `${totals.assignments}%`, note: "Submitted on time", tone: "purple" },
  ];

  /* Downloads the course table exactly as it is shown */
  const exportCsv = () => {
    const header = ["Course", "Students", "Attendance %", "Fees paid %", "Assignments %"];
    const lines = courses.map((c) =>
      [c.name, c.students, c.attendance, c.feePaid, c.assignments].map(csvCell).join(",")
    );
    const blob = new Blob([[header.map(csvCell).join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "course-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pk-page">
      <div className="pk-container">
        <PageHeader
          icon={ChartColumn}
          title="Reports"
          text="Admissions, fee collection, attendance and assignment results at a glance."
        >
          <Dropdown
            className="common-dropdown--header"
            label="Report period"
            value={range}
            options={RANGE_OPTIONS}
            onChange={setRange}
          />
          <button type="button" className="pk-btn" onClick={exportCsv}>
            <Download size={17} />
            Export CSV
          </button>
        </PageHeader>

        <Tiles items={tiles} label="Report summary" />

        <div className="pk-grid-2">
          <section className="pk-card pk-pad" aria-labelledby="rp-adm">
            <div className="pk-card-head">
              <div className="pk-card-title">
                <span className="pk-card-icon" aria-hidden="true"><Users size={19} /></span>
                <h2 id="rp-adm">New admissions by month</h2>
              </div>
            </div>
            <BarChart
              label="New admissions"
              data={months.map((m) => ({ label: m.label, value: m.admissions }))}
            />
          </section>

          <section className="pk-card pk-pad" aria-labelledby="rp-fee">
            <div className="pk-card-head">
              <div className="pk-card-title">
                <span className="pk-card-icon" aria-hidden="true"><IndianRupee size={19} /></span>
                <h2 id="rp-fee">Fees collected by month</h2>
              </div>
            </div>
            <BarChart
              label="Fees collected"
              format={lakh}
              data={months.map((m) => ({ label: m.label, value: m.collected }))}
            />
          </section>
        </div>

        <section className="pk-card" aria-labelledby="rp-course">
          <div className="pk-toolbar">
            <div className="pk-card-title" style={{ marginRight: "auto" }}>
              <span className="pk-card-icon" aria-hidden="true"><ChartColumn size={19} /></span>
              <h2 id="rp-course">Course-wise report</h2>
            </div>
            <Dropdown
              className="common-dropdown--header"
              label="Sort courses by"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
            />
          </div>

          <div className="pk-table-wrapper">
            <table className="pk-table">
              <thead>
                <tr>
                  <th scope="col">Course</th>
                  <th scope="col">Students</th>
                  <th scope="col">Attendance</th>
                  <th scope="col">Fees paid</th>
                  <th scope="col">Assignments</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.name}>
                    <td data-label="Course"><span className="pk-main">{c.name}</span></td>
                    <td data-label="Students">{c.students}</td>
                    {[["Attendance", c.attendance], ["Fees paid", c.feePaid], ["Assignments", c.assignments]].map(([label, value]) => (
                      <td key={label} data-label={label}>
                        <div style={{ display: "grid", gap: 6, minWidth: 130 }}>
                          <span className="pk-main">{value}%</span>
                          <Bar value={value} tone={levelFor(value)} label={`${c.name} ${label}`} />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reports;