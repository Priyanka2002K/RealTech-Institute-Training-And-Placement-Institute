import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, BookOpen, ChevronDown, CircleHelp, ClipboardCheck, Clock,
  IndianRupee, Mail, Phone, Search, Send, Users,
} from "lucide-react";

import Dropdown from "../../../components/Common/Dropdown";
import { Notice, PageHeader } from "../../../components/Common/PageKit";

const SUPPORT_EMAIL = "info@realtechinstitute.com";
const MAX_SUBJECT = 100;
const MAX_MESSAGE = 1000;

const FAQS = [
  { q: "How do I add a new student?", a: "Open Students and press Add Student. Fill in the name, email, phone, course and batch. You can also import many students at once with the Import button and a CSV file." },
  { q: "How do I record a fee payment?", a: "Open Fees & Payments, find the student and press the wallet icon. Enter the amount, payment mode and date. The paid and due amounts update straight away." },
  { q: "How do I send an announcement to a batch?", a: "Open Notifications & Announcements and choose Send Batch Notification. Enter a title, pick the batch, write your message and press Send / Publish. To send it later, set a time under Schedule." },
  { q: "When is attendance marked as low?", a: "The Attendance page highlights any class with attendance below 75%." },
  { q: "How do I create an assignment?", a: "Open Assignments and press Create Assignment. Choose the course and batch, set the due date and marks, and keep the status as Active so students can see it." },
  { q: "Can I export data?", a: "Yes. Fees & Payments and Reports both have an Export CSV button that downloads the records you have filtered or sorted." },
  { q: "A student forgot their password. What now?", a: "Ask them to use Forgot password on the login page. They get a reset link by email that works for 15 minutes." },
];

const GUIDES = [
  { label: "Students", path: "/admin/students", Icon: Users },
  { label: "Fees & Payments", path: "/admin/fees", Icon: IndianRupee },
  { label: "Attendance", path: "/admin/attendance", Icon: ClipboardCheck },
  { label: "Courses", path: "/admin/courses", Icon: BookOpen },
  { label: "Notifications", path: "/admin/notifications", Icon: Bell },
];

const CATEGORIES = ["General question", "Something is not working", "Feature request", "Billing"];
const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));
const EMPTY_FORM = { category: CATEGORIES[0], subject: "", message: "" };

function Help() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [search]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setNotice(null);
  };
  const change = (e) => setField(e.target.name, e.target.value);

  const submit = (e) => {
    e.preventDefault();
    const subject = form.subject.trim();
    const message = form.message.trim();
    if (!subject) return setError("Enter a subject.");
    if (message.length < 10) return setError("Describe your question in at least 10 characters.");

    /* Opens the admin's email app. Replace with your API call later.
       The form is kept in case no email app opens. */
    window.location.href =
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[${form.category}] ${subject}`)}` +
      `&body=${encodeURIComponent(message)}`;
    setNotice({
      type: "success",
      text: `Press Send in your email app to finish. If it did not open, email ${SUPPORT_EMAIL}.`,
    });
  };

  return (
    <div className="pk-page">
      <div className="pk-container">
        <PageHeader
          icon={CircleHelp}
          title="Help & Support"
          text="Find answers fast, or send a message to the support team."
        />

        <section className="pk-card pk-pad" style={{ marginBottom: 20 }} aria-label="Quick guides">
          <div className="pk-card-head">
            <div className="pk-card-title">
              <span className="pk-card-icon" aria-hidden="true"><BookOpen size={19} /></span>
              <h2>Jump to a page</h2>
            </div>
          </div>
          <div className="pk-quick">
            {GUIDES.map(({ label, path, Icon }) => (
              <button key={path} type="button" onClick={() => navigate(path)}>
                <Icon size={17} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </section>

        <div className="pk-grid-2" style={{ alignItems: "start" }}>
          <section className="pk-card pk-pad" aria-labelledby="help-faq">
            <div className="pk-card-head">
              <div className="pk-card-title">
                <span className="pk-card-icon" aria-hidden="true"><CircleHelp size={19} /></span>
                <h2 id="help-faq">Frequently asked questions</h2>
              </div>
            </div>

            <label className="pk-search" style={{ marginBottom: 12 }}>
              <Search size={17} />
              <input
                type="search"
                placeholder="Search questions"
                aria-label="Search questions"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOpenIndex(0);
                }}
              />
            </label>

            {visible.length === 0 ? (
              <p className="pk-muted">No question matches “{search}”. Send us a message instead.</p>
            ) : (
              <ul className="pk-faq">
                {visible.map((f, i) => (
                  <li key={f.q}>
                    <button
                      type="button"
                      aria-expanded={openIndex === i}
                      onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                    >
                      {f.q}
                      <ChevronDown size={18} aria-hidden="true" />
                    </button>
                    {openIndex === i && <p>{f.a}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div>
            <section className="pk-card pk-pad" style={{ marginBottom: 20 }} aria-labelledby="help-contact">
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><Phone size={19} /></span>
                  <h2 id="help-contact">Contact us</h2>
                </div>
              </div>
              <div className="pk-contact">
                <a href={`mailto:${SUPPORT_EMAIL}`}>
                  <Mail size={18} aria-hidden="true" />
                  <span>{SUPPORT_EMAIL}<small>Email support</small></span>
                </a>
                <a href="tel:+919876543210">
                  <Phone size={18} aria-hidden="true" />
                  <span>+91 98765 43210<small>Call us</small></span>
                </a>
                <div>
                  <Clock size={18} aria-hidden="true" />
                  <span>Mon to Sat, 9:00 AM to 6:00 PM<small>Support hours</small></span>
                </div>
              </div>
            </section>

            <section className="pk-card pk-pad" aria-labelledby="help-msg">
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><Send size={19} /></span>
                  <h2 id="help-msg">Send a message</h2>
                </div>
              </div>

              <Notice notice={notice} onClose={() => setNotice(null)} />

              <form className="pk-form" onSubmit={submit} noValidate>
                <label>
                  Topic
                  <Dropdown
                    label="Topic"
                    value={form.category}
                    options={CATEGORY_OPTIONS}
                    onChange={(v) => setField("category", v)}
                  />
                </label>
                <label>
                  Subject
                  <input name="subject" value={form.subject} onChange={change} maxLength={MAX_SUBJECT} placeholder="What do you need help with?" />
                </label>
                <label>
                  Message
                  <textarea name="message" value={form.message} onChange={change} maxLength={MAX_MESSAGE} placeholder="Describe what happened and which page you were on" />
                  <small>{form.message.length} / {MAX_MESSAGE}</small>
                </label>
                {error && <p className="pk-form-error" role="alert">{error}</p>}
                <div className="pk-form-actions">
                  <button
                    type="button"
                    className="pk-btn pk-btn-outline"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setError("");
                      setNotice(null);
                    }}
                  >
                    Clear
                  </button>
                  <button type="submit" className="pk-btn">
                    <Send size={16} />
                    Send message
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Help;