
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleCheck, Download, Eye, IndianRupee, Receipt,
  RotateCcw, Search, TriangleAlert, Wallet, X,
} from "lucide-react";

import { dayOffset, logActivity, seedFees, useStoredList } from "../../../services/adminData";
import { useAdminSearch } from "../../../hooks/useAdminSearch";

import "./Fees.css";

const COURSES = ["Btech", "Bcs", "BCA", "MCA", "Bcom"];
const MODES = ["Cash", "UPI", "Card", "Bank transfer"];

const COURSE_OPTIONS = [
  { value: "All", label: "All courses" },
  ...COURSES.map((c) => ({ value: c, label: c })),
];

const MODE_OPTIONS = MODES.map((m) => ({ value: m, label: m }));

const PAGE_SIZE = 8;
const STATUS_FILTERS = ["All", "Paid", "Partial", "Pending", "Overdue"];
const PILL = { Paid: "good", Partial: "info", Pending: "warn", Overdue: "bad" };
const TONES = ["tone-blue", "tone-green", "tone-red", "tone-purple", "tone-orange", "tone-teal"];

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const paidOf = (r) => r.history.reduce((sum, p) => sum + p.amount, 0);
const dueOf = (r) => Math.max(0, r.total - paidOf(r));

const statusOf = (r) => {
  if (dueOf(r) === 0) return "Paid";
  if (r.dueDate < dayOffset(0)) return "Overdue";
  return paidOf(r) > 0 ? "Partial" : "Pending";
};

const initials = (name) =>
  name.trim().split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

const toneFor = (id) =>
  TONES[(parseInt(id.replace(/\D/g, ""), 10) || 0) % TONES.length];

const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;

function Pill({ status }) {
  return <span className={`afe-pill afe-pill-${PILL[status]}`}>{status}</span>;
}

/* =========================================
   CUSTOM DROPDOWN
   Attendance-style orange dropdown
========================================= */

function Dropdown({ label, value, options, onChange, className = "" }) {
  const id = useId();
  const dropdownRef = useRef(null);
  const [open, setOpen] = useState(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setActiveIndex(selectedIndex);
    }
  }, [open, selectedIndex]);

  const selectOption = (option) => {
    onChange(option.value);
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!open) {
        setActiveIndex(selectedIndex);
        setOpen(true);
      } else {
        setActiveIndex((current) =>
          Math.min(current + 1, options.length - 1)
        );
      }
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setActiveIndex(selectedIndex);
        setOpen(true);
      } else {
        setActiveIndex((current) => Math.max(current - 1, 0));
      }
    }

    if (event.key === "Home" && open) {
      event.preventDefault();
      setActiveIndex(0);
    }

    if (event.key === "End" && open) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    }

    if (
      (event.key === "Enter" || event.key === " ") &&
      open
    ) {
      event.preventDefault();

      if (options[activeIndex]) {
        selectOption(options[activeIndex]);
      }
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }

    if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const selectedOption = options.find(
    (option) => option.value === value
  );

  return (
    <div
      className={`afe-dropdown ${className}`}
      ref={dropdownRef}
    >
      <button
        type="button"
        className="afe-dropdown-btn"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={
          open ? `${id}-option-${activeIndex}` : undefined
        }
        onClick={() => {
          if (!open) setActiveIndex(selectedIndex);
          setOpen((previous) => !previous);
        }}
        onKeyDown={handleKeyDown}
      >
        <span>{selectedOption?.label ?? value}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <ul
          id={`${id}-listbox`}
          className="afe-dropdown-menu"
          role="listbox"
          aria-label={label}
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            const active = index === activeIndex;

            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={selected}
                className={[
                  "afe-dropdown-option",
                  active ? "is-active" : "",
                  selected ? "is-selected" : "",
                ].filter(Boolean).join(" ")}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option)}
              >
                <span>{option.label}</span>
                {selected && <Check size={16} aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* =========================================
   MODAL
========================================= */

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="afe-modal-overlay" onClick={onClose}>
      <div
        className="afe-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="afe-modal-header">
          <h3>{title}</h3>

          <button
            type="button"
            className="afe-modal-close"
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

/* =========================================
   SUMMARY TILES
========================================= */

function SummaryTiles({ list }) {
  const billed = list.reduce((s, r) => s + r.total, 0);
  const collected = list.reduce((s, r) => s + paidOf(r), 0);
  const due = list.reduce((s, r) => s + dueOf(r), 0);
  const overdue = list.filter((r) => statusOf(r) === "Overdue");
  const pct = billed ? Math.round((collected / billed) * 100) : 0;

  const tiles = [
    {
      Icon: IndianRupee,
      title: "Total Fees",
      value: inr(billed),
      note: `${list.length} students`,
    },
    {
      Icon: CircleCheck,
      title: "Collected",
      value: inr(collected),
      note: `${pct}% of total fees`,
      tone: "green",
    },
    {
      Icon: Wallet,
      title: "Total Due",
      value: inr(due),
      note: `${list.filter((r) => dueOf(r) > 0).length} students with dues`,
      tone: "amber",
    },
    {
      Icon: TriangleAlert,
      title: "Overdue",
      value: overdue.length,
      note: `${inr(overdue.reduce((s, r) => s + dueOf(r), 0))} past due date`,
      tone: "red",
    },
  ];

  return (
    <>
      <section className="afe-summary" aria-label="Fee summary">
        {tiles.map(({ Icon, title, value, note, tone }) => (
          <div className="afe-tile" key={title}>
            <div className={`afe-tile-icon ${tone ? `tone-${tone}` : ""}`}>
              <Icon size={24} />
            </div>

            <div className="afe-tile-text">
              <p className="afe-tile-title">{title}</p>
              <h3>{value}</h3>
              <span className="afe-tile-note">{note}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="afe-collection" aria-label="Collection progress">
        <div className="afe-collection-top">
          <strong>Collection progress</strong>
          <span>{inr(collected)} of {inr(billed)}</span>
        </div>

        <div
          className="afe-bar afe-bar-good"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Fees collected"
        >
          <div
            className="afe-bar-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>
    </>
  );
}

/* =========================================
   PAYMENT FORM
========================================= */

function PaymentForm({ record, onSave, onClose }) {
  const due = dueOf(record);

  const [amount, setAmount] = useState(String(due));
  const [mode, setMode] = useState("UPI");
  const [date, setDate] = useState(dayOffset(0));
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();

    const value = Number(amount);

    if (!(value > 0)) {
      return setError("Enter an amount greater than zero.");
    }

    if (value > due) {
      return setError(`The amount cannot be more than the due amount (${inr(due)}).`);
    }

    if (!Number.isInteger(value)) {
      return setError("Enter the amount in whole rupees.");
    }

    if (!date) {
      return setError("Choose the payment date.");
    }

    if (date > dayOffset(0)) {
      return setError("The payment date cannot be in the future.");
    }

    onSave(record.id, { amount: value, mode, date });
  };

  return (
    <Modal
      title={`Record payment: ${record.student}`}
      onClose={onClose}
    >
      <dl className="afe-details afe-details-gap">
        <div><dt>Total fee</dt><dd>{inr(record.total)}</dd></div>
        <div><dt>Already paid</dt><dd>{inr(paidOf(record))}</dd></div>
        <div><dt>Due amount</dt><dd>{inr(due)}</dd></div>
      </dl>

      <form className="afe-form" onSubmit={submit} noValidate>
        <div className="afe-form-row">
          <label>
            Amount (₹)
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              autoFocus
            />
          </label>

          <div className="afe-field">
            Payment mode

            <Dropdown
              label="Payment mode"
              value={mode}
              options={MODE_OPTIONS}
              onChange={setMode}
            />
          </div>
        </div>

        <label>
          Payment date
          <input
            type="date"
            value={date}
            max={dayOffset(0)}
            onChange={(e) => {
              setDate(e.target.value);
              setError("");
            }}
          />
        </label>

        {error && (
          <p className="afe-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="afe-form-actions">
          <button
            type="button"
            className="afe-btn afe-btn-outline"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="afe-btn">
            Save payment
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* =========================================
   RECORD DETAILS
========================================= */

function RecordDetails({ record, onClose, onPay }) {
  const due = dueOf(record);
  const history = [...record.history].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  return (
    <Modal title={record.student} onClose={onClose}>
      <dl className="afe-details">
        <div><dt>Student ID</dt><dd>{record.id}</dd></div>
        <div><dt>Course / Batch</dt><dd>{record.course} &middot; {record.batch}</dd></div>
        <div><dt>Total fee</dt><dd>{inr(record.total)}</dd></div>
        <div><dt>Paid</dt><dd>{inr(paidOf(record))}</dd></div>
        <div><dt>Due</dt><dd>{inr(due)}</dd></div>
        <div>
          <dt>Next due date</dt>
          <dd>{due ? formatDate(record.dueDate) : "Nothing due"}</dd>
        </div>
        <div><dt>Status</dt><dd><Pill status={statusOf(record)} /></dd></div>
      </dl>

      <h4 className="afe-subhead">Payment history</h4>

      {history.length === 0 ? (
        <p className="afe-muted">No payments recorded yet.</p>
      ) : (
        <ul className="afe-history">
          {history.map((p, i) => (
            <li key={i}>
              <Receipt size={16} aria-hidden="true" />
              <span>
                {formatDate(p.date)}
                <small>{p.mode}</small>
              </span>
              <strong>{inr(p.amount)}</strong>
            </li>
          ))}
        </ul>
      )}

      {due > 0 && (
        <div className="afe-form-actions">
          <button type="button" className="afe-btn" onClick={onPay}>
            <Wallet size={16} /> Record payment
          </button>
        </div>
      )}
    </Modal>
  );
}

/* =========================================
   MAIN FEES PAGE
========================================= */

function Fees() {
  const navigate = useNavigate();

  const [records, setRecords] = useStoredList("fees", seedFees);
  const [search, setSearch] = useAdminSearch();

  const [status, setStatus] = useState("All");
  const [course, setCourse] = useState("All");
  const [page, setPage] = useState(1);

  const [viewingId, setViewingId] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();

    return records.filter(
      (r) =>
        (status === "All" || statusOf(r) === status) &&
        (course === "All" || r.course === course) &&
        (!q ||
          [r.student, r.id, r.batch, r.course].some((v) =>
            v.toLowerCase().includes(q)
          ))
    );
  }, [records, status, course, search]);

  const countFor = (f) =>
    f === "All"
      ? records.length
      : records.filter((r) => statusOf(r) === f).length;

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;

  const rows = visible.slice(start, start + PAGE_SIZE);

  const showingFrom = visible.length === 0 ? 0 : start + 1;
  const showingTo = Math.min(start + PAGE_SIZE, visible.length);

  const viewing = records.find((r) => r.id === viewingId);
  const paying = records.find((r) => r.id === payingId);

  const resetFilters = () => {
    setStatus("All");
    setCourse("All");
    setSearch("");
    setPage(1);
  };

  const savePayment = (id, payment) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, history: [...r.history, payment] }
          : r
      )
    );

    const who = records.find((r) => r.id === id)?.student;

    logActivity({
      type: "fee",
      title: "Fee payment received",
      sub: `${who} – ${inr(payment.amount)}`,
    });

    setNotice({
      type: "success",
      text: `${inr(payment.amount)} received from ${who}.`,
    });

    setPayingId(null);
  };

  const remind = (r) =>
    setNotice({
      type: "success",
      text: `${r.student} has ${inr(dueOf(r))} due. Use “Send Fee Reminders” to write and send the message.`,
    });

  const exportCsv = () => {
    if (visible.length === 0) {
      setNotice({
        type: "error",
        text: "No records to export. Change your search or filters.",
      });
      return;
    }

    const header = [
      "Student ID", "Name", "Course", "Batch",
      "Total", "Paid", "Due", "Due date", "Status",
    ];

    const lines = visible.map((r) =>
      [
        r.id,
        r.student,
        r.course,
        r.batch,
        r.total,
        paidOf(r),
        dueOf(r),
        r.dueDate,
        statusOf(r),
      ].map(csvCell).join(",")
    );

    const blob = new Blob(
      [[header.map(csvCell).join(","), ...lines].join("\n")],
      { type: "text/csv" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `fees-${dayOffset(0)}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="afe-page">
      <div className="afe-container">
        <header className="afe-head">
          <div className="afe-title-row">
            <span className="afe-title-icon" aria-hidden="true">
              <IndianRupee size={30} strokeWidth={1.8} />
            </span>

            <div className="afe-title-text">
              <h1>Fees &amp; Payments</h1>
              <p>
                Track fee collection, record payments and follow up on pending dues.
              </p>
            </div>
          </div>

          <div className="afe-actions">
            <button
              type="button"
              className="afe-btn afe-btn-outline afe-btn-dark"
              onClick={exportCsv}
            >
              <Download size={17} /> Export CSV
            </button>

            <button
              type="button"
              className="afe-btn"
              onClick={() => navigate("/admin/notifications")}
            >
              <Bell size={17} /> Send Fee Reminders
            </button>
          </div>
        </header>

        {notice && (
          <div
            className={`afe-notice afe-notice-${notice.type}`}
            role="status"
          >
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

        <SummaryTiles list={records} />

        <section className="afe-card afe-card-table" aria-label="Student fees">
          <div className="afe-toolbar">
            <div className="afe-tabs" role="group" aria-label="Filter by status">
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

            <label className="afe-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search by name, student ID or batch"
                aria-label="Search fee records"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <Dropdown
              className="afe-select"
              label="Filter by course"
              value={course}
              options={COURSE_OPTIONS}
              onChange={(value) => {
                setCourse(value);
                setPage(1);
              }}
            />

            <button
              type="button"
              className="afe-reset"
              onClick={resetFilters}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          <div className="afe-table-wrapper">
            <table className="afe-table">
              <thead>
                <tr>
                  {[
                    "Student", "Course / Batch", "Total", "Paid",
                    "Due", "Due Date", "Status", "Actions",
                  ].map((h) => (
                    <th key={h} scope="col">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.length === 0 && (
                  <tr className="afe-empty-row">
                    <td colSpan={8}>
                      {search.trim()
                        ? `No fee records match “${search.trim()}”.`
                        : "No fee records match your filters."}
                    </td>
                  </tr>
                )}

                {rows.map((r) => {
                  const due = dueOf(r);

                  return (
                    <tr key={r.id}>
                      <td data-label="Student">
                        <div className="afe-person">
                          <span
                            className={`afe-avatar ${toneFor(r.id)}`}
                            aria-hidden="true"
                          >
                            {initials(r.student)}
                          </span>

                          <div>
                            <span className="afe-main">{r.student}</span>
                            <span className="afe-sub">{r.id}</span>
                          </div>
                        </div>
                      </td>

                      <td data-label="Course / Batch">
                        <span className="afe-main">{r.course}</span>
                        <span className="afe-sub">{r.batch}</span>
                      </td>

                      <td data-label="Total">{inr(r.total)}</td>

                      <td data-label="Paid">
                        <span className="afe-paid">{inr(paidOf(r))}</span>
                      </td>

                      <td data-label="Due">
                        <span className={due ? "afe-owed" : ""}>
                          {inr(due)}
                        </span>
                      </td>

                      <td data-label="Due Date">
                        {due ? formatDate(r.dueDate) : "None"}
                      </td>

                      <td data-label="Status">
                        <Pill status={statusOf(r)} />
                      </td>

                      <td data-label="Actions">
                        <div className="afe-row-actions">
                          <button
                            type="button"
                            className="afe-icon-btn"
                            aria-label={`View ${r.student}`}
                            title="View details"
                            onClick={() => setViewingId(r.id)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            className="afe-icon-btn"
                            aria-label={`Record payment for ${r.student}`}
                            title="Record payment"
                            disabled={due === 0}
                            onClick={() => setPayingId(r.id)}
                          >
                            <Wallet size={16} />
                          </button>

                          <button
                            type="button"
                            className="afe-icon-btn"
                            aria-label={`Send reminder to ${r.student}`}
                            title="Send reminder"
                            disabled={due === 0}
                            onClick={() => remind(r)}
                          >
                            <Bell size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="afe-footer">
            <p aria-live="polite">
              Showing {showingFrom} to {showingTo} of {visible.length} students
            </p>

            <div className="afe-pagination">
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
        </section>
      </div>

      {viewing && (
        <RecordDetails
          record={viewing}
          onClose={() => setViewingId(null)}
          onPay={() => {
            setPayingId(viewing.id);
            setViewingId(null);
          }}
        />
      )}

      {paying && (
        <PaymentForm
          record={paying}
          onSave={savePayment}
          onClose={() => setPayingId(null)}
        />
      )}
    </div>
  );
}

export default Fees;
