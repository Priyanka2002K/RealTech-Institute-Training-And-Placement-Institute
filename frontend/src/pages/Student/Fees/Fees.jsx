import { useEffect, useState } from "react";
import {
  CalendarDays,
  CircleCheck,
  CreditCard,
  Download,
  IndianRupee,
  Landmark,
  Mail,
  Receipt,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";

import "./Fees.css";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
   Paid, due, status and the payment history are all worked
   out from the list of installments.
--------------------------------------------------------- */

const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const feeInfo = {
  course: "Data Analysis Using AI",
  batch: "Batch 01",
  studentId: "STU012",
  student: "Student Name",
};

const initialInstallments = [
  { id: 1, label: "Admission fee", amount: 20000, dueDate: dayOffset(-120), paid: { date: dayOffset(-122), mode: "UPI", ref: "RCT-1001" } },
  { id: 2, label: "Installment 1", amount: 30000, dueDate: dayOffset(-60), paid: { date: dayOffset(-62), mode: "Card", ref: "RCT-1002" } },
  { id: 3, label: "Installment 2", amount: 30000, dueDate: dayOffset(6), paid: null },
  { id: 4, label: "Installment 3", amount: 30000, dueDate: dayOffset(60), paid: null },
];

const MODES = [
  { key: "UPI", Icon: Smartphone, note: "Pay with any UPI app" },
  { key: "Card", Icon: CreditCard, note: "Debit or credit card" },
  { key: "Net banking", Icon: Landmark, note: "Pay from your bank" },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const PILL = { Paid: "good", Overdue: "bad", Due: "warn", Upcoming: "mute" };

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const daysLeft = (iso) => {
  const today = new Date(`${dayOffset(0)}T00:00:00`);
  return Math.round((new Date(`${iso}T00:00:00`) - today) / 86400000);
};

/* Due = within the next 30 days, Upcoming = further away */
const stateOf = (i) => {
  if (i.paid) return "Paid";
  const left = daysLeft(i.dueDate);
  if (left < 0) return "Overdue";
  return left <= 30 ? "Due" : "Upcoming";
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function Pill({ label }) {
  return <span className={`sfe-pill sfe-pill-${PILL[label]}`}>{label}</span>;
}

function PayModal({ items, onPay, onClose }) {
  const [mode, setMode] = useState(MODES[0].key);
  const total = items.reduce((s, i) => s + i.amount, 0);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sfe-modal-overlay" onClick={onClose}>
      <div className="sfe-modal" role="dialog" aria-modal="true" aria-label="Pay fees" onClick={(e) => e.stopPropagation()}>
        <div className="sfe-modal-header">
          <h3>Pay fees</h3>
          <button type="button" className="sfe-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <ul className="sfe-pay-list">
          {items.map((i) => (
            <li key={i.id}>
              <span>{i.label}<small>Due {formatDate(i.dueDate)}</small></span>
              <strong>{inr(i.amount)}</strong>
            </li>
          ))}
          <li className="sfe-pay-total">
            <span>Total to pay</span>
            <strong>{inr(total)}</strong>
          </li>
        </ul>

        <fieldset className="sfe-modes">
          <legend>Payment method</legend>
          {MODES.map(({ key, Icon, note }) => (
            <label key={key} className={mode === key ? "is-on" : ""}>
              <input type="radio" name="mode" value={key} checked={mode === key} onChange={() => setMode(key)} />
              <Icon size={20} aria-hidden="true" />
              <span>{key}<small>{note}</small></span>
            </label>
          ))}
        </fieldset>

        <p className="sfe-demo">Demo checkout: no money is charged. Connect your payment gateway in the onPay handler.</p>

        <div className="sfe-form-actions">
          <button type="button" className="sfe-btn sfe-btn-outline" onClick={onClose}>Cancel</button>
          <button type="button" className="sfe-btn" onClick={() => onPay(items.map((i) => i.id), mode)}>
            <Wallet size={16} /> Pay {inr(total)}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Fees() {
  const [installments, setInstallments] = useState(initialInstallments);
  const [paying, setPaying] = useState(null); // array of installments
  const [notice, setNotice] = useState(null);

  const total = installments.reduce((s, i) => s + i.amount, 0);
  const paid = installments.filter((i) => i.paid).reduce((s, i) => s + i.amount, 0);
  const due = total - paid;
  const pct = total ? Math.round((paid / total) * 100) : 0;

  const unpaid = installments.filter((i) => !i.paid);
  const next = [...unpaid].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const overdue = unpaid.filter((i) => stateOf(i) === "Overdue");
  const dueNow = unpaid.filter((i) => ["Due", "Overdue"].includes(stateOf(i)));

  const history = installments
    .filter((i) => i.paid)
    .sort((a, b) => b.paid.date.localeCompare(a.paid.date));

  const tiles = [
    { Icon: IndianRupee, title: "Total Fee", value: inr(total), note: feeInfo.course },
    { Icon: CircleCheck, title: "Paid", value: inr(paid), note: `${pct}% completed`, tone: "green" },
    { Icon: Wallet, title: "Balance Due", value: inr(due), note: due ? `${unpaid.length} installments left` : "Nothing to pay", tone: due ? "amber" : "green" },
    { Icon: CalendarDays, title: "Next Due Date", value: next ? formatDate(next.dueDate) : "None", note: next ? next.label : "All fees cleared", tone: "blue" },
  ];

  const pay = (ids, mode) => {
    const date = dayOffset(0);
    const stamp = Date.now();
    setInstallments((prev) =>
      prev.map((i) => (ids.includes(i.id) ? { ...i, paid: { date, mode, ref: `RCT-${stamp}-${i.id}` } } : i))
    );
    setPaying(null);
    setNotice(`Payment successful. ${ids.length === 1 ? "Your receipt is" : "Your receipts are"} in the payment history.`);
  };

  /* A plain text receipt for now. Swap in a PDF from your API later. */
  const downloadReceipt = (i) => {
    const text = [
      "REAL TECH INSTITUTE - FEE RECEIPT",
      "",
      `Receipt no: ${i.paid.ref}`,
      `Student: ${feeInfo.student} (${feeInfo.studentId})`,
      `Course: ${feeInfo.course}, ${feeInfo.batch}`,
      `Paid for: ${i.label}`,
      `Amount: ${inr(i.amount)}`,
      `Paid on: ${formatDate(i.paid.date)} via ${i.paid.mode}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${i.paid.ref}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sfe-page">
      <div className="sfe-container">
        <header className="sfe-head">
          <div className="sfe-title-row">
            <span className="sfe-title-icon" aria-hidden="true">
              <IndianRupee size={30} strokeWidth={1.8} />
            </span>
            <div className="sfe-title-text">
              <h1>Fees</h1>
              <p>Check your installments, pay online and download your receipts.</p>
            </div>
          </div>

          {dueNow.length > 0 && (
            <button type="button" className="sfe-btn" onClick={() => setPaying(dueNow)}>
              <Wallet size={17} />
              Pay {inr(dueNow.reduce((s, i) => s + i.amount, 0))} now
            </button>
          )}
        </header>

        {notice && (
          <div className="sfe-notice sfe-notice-success" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        {overdue.length > 0 && (
          <div className="sfe-notice sfe-notice-error" role="alert">
            <span>
              {overdue.length} {overdue.length === 1 ? "installment is" : "installments are"} overdue. Please pay as soon as you can.
            </span>
          </div>
        )}

        <section className="sfe-summary" aria-label="Fee summary">
          {tiles.map(({ Icon, title, value, note, tone }) => (
            <div className="sfe-tile" key={title}>
              <div className={`sfe-tile-icon ${tone ? `tone-${tone}` : ""}`}><Icon size={24} /></div>
              <div className="sfe-tile-text">
                <p className="sfe-tile-title">{title}</p>
                <h3>{value}</h3>
                <span className="sfe-tile-note">{note}</span>
              </div>
            </div>
          ))}
        </section>

        <section className="sfe-progress" aria-label="Payment progress">
          <div className="sfe-progress-top">
            <strong>Payment progress</strong>
            <span>{inr(paid)} of {inr(total)} paid</span>
          </div>
          <div className="sfe-bar sfe-bar-good" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Fees paid">
            <div className="sfe-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </section>

        <section className="sfe-card sfe-card-table sfe-block" aria-labelledby="sfe-inst">
          <div className="sfe-card-head sfe-pad">
            <div className="sfe-card-title">
              <span className="sfe-card-icon" aria-hidden="true"><CalendarDays size={19} /></span>
              <h2 id="sfe-inst">Installments</h2>
            </div>
          </div>
          <div className="sfe-table-wrapper">
            <table className="sfe-table">
              <thead>
                <tr>
                  <th scope="col">Installment</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Due Date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {installments.map((i) => {
                  const state = stateOf(i);
                  return (
                    <tr key={i.id}>
                      <td data-label="Installment"><span className="sfe-main">{i.label}</span></td>
                      <td data-label="Amount">{inr(i.amount)}</td>
                      <td data-label="Due Date">{formatDate(i.dueDate)}</td>
                      <td data-label="Status"><Pill label={state} /></td>
                      <td data-label="Action">
                        {i.paid ? (
                          <button type="button" className="sfe-btn sfe-btn-outline sfe-btn-small" onClick={() => downloadReceipt(i)}>
                            <Download size={14} /> Receipt
                          </button>
                        ) : (
                          <button type="button" className="sfe-btn sfe-btn-small" onClick={() => setPaying([i])}>
                            <Wallet size={14} /> Pay now
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="sfe-two">
          <section className="sfe-card sfe-pad-all" aria-labelledby="sfe-hist">
            <div className="sfe-card-head">
              <div className="sfe-card-title">
                <span className="sfe-card-icon" aria-hidden="true"><Receipt size={19} /></span>
                <h2 id="sfe-hist">Payment History</h2>
              </div>
            </div>
            {history.length === 0 ? (
              <p className="sfe-muted">No payments made yet.</p>
            ) : (
              <ul className="sfe-history">
                {history.map((i) => (
                  <li key={i.id}>
                    <span className="sfe-history-icon" aria-hidden="true"><CircleCheck size={18} /></span>
                    <span className="sfe-history-text">
                      <strong>{i.label}</strong>
                      <small>{formatDate(i.paid.date)} &middot; {i.paid.mode} &middot; {i.paid.ref}</small>
                    </span>
                    <strong>{inr(i.amount)}</strong>
                    <button type="button" className="sfe-icon-btn" aria-label={`Download receipt for ${i.label}`} title="Download receipt" onClick={() => downloadReceipt(i)}>
                      <Download size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="sfe-card sfe-pad-all" aria-labelledby="sfe-help">
            <div className="sfe-card-head">
              <div className="sfe-card-title">
                <span className="sfe-card-icon" aria-hidden="true"><Mail size={19} /></span>
                <h2 id="sfe-help">Need Help?</h2>
              </div>
            </div>
            <dl className="sfe-details">
              <div><dt>Student</dt><dd>{feeInfo.student}</dd></div>
              <div><dt>Student ID</dt><dd>{feeInfo.studentId}</dd></div>
              <div><dt>Course</dt><dd>{feeInfo.course}</dd></div>
              <div><dt>Batch</dt><dd>{feeInfo.batch}</dd></div>
            </dl>
            <p className="sfe-muted sfe-help-text">
              If a payment is not showing or the amount looks wrong, write to the accounts office with your student ID.
            </p>
            <a className="sfe-btn sfe-btn-outline" href={`mailto:info@realtechinstitute.com?subject=Fee query ${feeInfo.studentId}`}>
              <Mail size={16} /> Email accounts office
            </a>
          </section>
        </div>
      </div>

      {paying && <PayModal items={paying} onPay={pay} onClose={() => setPaying(null)} />}
    </div>
  );
}

export default Fees;