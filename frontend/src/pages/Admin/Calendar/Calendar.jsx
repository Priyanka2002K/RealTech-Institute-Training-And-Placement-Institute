import { useMemo, useState } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight, ClipboardList, IndianRupee,
  Pencil, Plus, Star, Sun, Trash2, Video,
} from "lucide-react";

import Dropdown from "../../../components/Common/Dropdown";
import { Empty, Modal, Notice, PageHeader, Tiles } from "../../../components/Common/PageKit";
import { dayOffset, useStoredList } from "../../../services/adminData";

/* Demo events. Replace with your API response later. */
const initialEvents = [
  { id: 1, title: "Python Programming, Batch 01", date: dayOffset(0), time: "10:00", type: "Class" },
  { id: 2, title: "Web Development, Batch 02", date: dayOffset(0), time: "14:00", type: "Class" },
  { id: 3, title: "HTML Basics due", date: dayOffset(3), time: "23:59", type: "Assignment" },
  { id: 4, title: "Installment 2 due date", date: dayOffset(6), time: "", type: "Fee" },
  { id: 5, title: "Festival holiday", date: dayOffset(8), time: "", type: "Holiday" },
  { id: 6, title: "Cloud Technologies workshop", date: dayOffset(10), time: "10:00", type: "Event" },
  { id: 7, title: "Database Design due", date: dayOffset(1), time: "23:59", type: "Assignment" },
  { id: 8, title: "Data Analysis, Batch 01", date: dayOffset(2), time: "11:00", type: "Class" },
  { id: 9, title: "Parents meeting", date: dayOffset(14), time: "16:00", type: "Event" },
  { id: 10, title: "Mid term exams begin", date: dayOffset(18), time: "09:30", type: "Event" },
  { id: 11, title: "Python Programming, Batch 01", date: dayOffset(-2), time: "10:00", type: "Class" },
  { id: 12, title: "Fee reminder sent", date: dayOffset(-4), time: "", type: "Fee" },
];

const TYPES = ["Class", "Assignment", "Fee", "Holiday", "Event"];
const TYPE_OPTIONS = TYPES.map((t) => ({ value: t, label: t }));
const TYPE_ICONS = { Class: Video, Assignment: ClipboardList, Fee: IndianRupee, Holiday: Sun, Event: Star };
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pad = (n) => String(n).padStart(2, "0");
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const slug = (t) => t.toLowerCase();
const asDate = (iso) => new Date(`${iso}T00:00:00`);
const formatLong = (iso) =>
  asDate(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatShort = (iso) =>
  asDate(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
const formatTime = (t) => {
  if (!t) return "All day";
  const [h, m] = t.split(":").map(Number);
  return `${pad(((h + 11) % 12) + 1)}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
};
const byTime = (a, b) => (a.time || "").localeCompare(b.time || "");

function EventForm({ event, initialDate, events, onSave, onClose }) {
  const [form, setForm] = useState(event || { title: "", date: initialDate, time: "", type: "Event" });
  const [error, setError] = useState("");
  const isEdit = Boolean(event);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };
  const change = (e) => setField(e.target.name, e.target.value);

  const submit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return setError("Enter a title for the event.");
    if (!form.date) return setError("Choose a date.");
    const duplicate = events.some(
      (x) =>
        x.id !== form.id && x.date === form.date && x.time === form.time &&
        x.title.toLowerCase() === title.toLowerCase()
    );
    if (duplicate) return setError("This event already exists on that date and time.");
    onSave({ ...form, title });
  };

  return (
    <Modal title={isEdit ? "Edit event" : "Add event"} onClose={onClose}>
      <form className="pk-form" onSubmit={submit} noValidate>
        <label>
          Title
          <input name="title" value={form.title} onChange={change} maxLength={80} placeholder="e.g. Placement drive" autoFocus />
        </label>
        <div className="pk-form-row">
          <label>
            Date
            <input name="date" type="date" value={form.date} onChange={change} />
          </label>
          <label>
            Time <small>(leave empty for all day)</small>
            <input name="time" type="time" value={form.time} onChange={change} />
          </label>
        </div>
        <label>
          Type
          <Dropdown label="Event type" value={form.type} options={TYPE_OPTIONS} onChange={(v) => setField("type", v)} />
        </label>
        {error && <p className="pk-form-error" role="alert">{error}</p>}
        <div className="pk-form-actions">
          <button type="button" className="pk-btn pk-btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="pk-btn">{isEdit ? "Save changes" : "Add event"}</button>
        </div>
      </form>
    </Modal>
  );
}

function Calendar() {
  const today = dayOffset(0);
  const now = new Date();

  /* saved in the browser, so events survive refresh and page changes */
  const [events, setEvents] = useStoredList("calendar", initialEvents);
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(today);
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(null); // event object, or "new"
  const [notice, setNotice] = useState(null);

  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const monthPrefix = `${cursor.y}-${pad(cursor.m + 1)}`;

  const filtered = useMemo(
    () => events.filter((e) => filter === "All" || e.type === filter),
    [events, filter]
  );

  const byDate = useMemo(() => {
    const map = new Map();
    filtered.forEach((e) => map.set(e.date, [...(map.get(e.date) || []), e]));
    map.forEach((list) => list.sort(byTime));
    return map;
  }, [filtered]);

  const lead = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cellCount = Math.ceil((lead + daysInMonth) / 7) * 7;

  const inMonth = events.filter((e) => e.date.startsWith(monthPrefix));
  const countType = (t) => inMonth.filter((e) => e.type === t).length;

  const tiles = [
    { Icon: CalendarDays, title: "Events This Month", value: inMonth.length, note: monthLabel },
    { Icon: Video, title: "Classes", value: countType("Class"), note: "Scheduled sessions", tone: "blue" },
    { Icon: ClipboardList, title: "Deadlines", value: countType("Assignment") + countType("Fee"), note: "Assignments and fees", tone: "amber" },
    { Icon: Sun, title: "Holidays", value: countType("Holiday"), note: "Institute closed", tone: "green" },
  ];

  const dayEvents = byDate.get(selected) || [];
  const upcoming = filtered
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b))
    .slice(0, 5);

  /* the selected day follows the month on screen */
  const moveMonth = (step) => {
    const d = new Date(cursor.y, cursor.m + step, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    setCursor({ y, m });
    setSelected(today.startsWith(`${y}-${pad(m + 1)}`) ? today : toIso(y, m, 1));
  };

  const goToday = () => {
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
    setSelected(today);
  };

  const saveEvent = (data) => {
    const isEdit = Boolean(data.id);
    setEvents((prev) =>
      isEdit ? prev.map((e) => (e.id === data.id ? data : e)) : [...prev, { ...data, id: Date.now() }]
    );
    const [y, m] = data.date.split("-").map(Number);
    setCursor({ y, m: m - 1 });
    setSelected(data.date);
    setFilter("All");
    setEditing(null);
    setNotice({ type: "success", text: `${data.title} was ${isEdit ? "updated" : "added"} on ${formatShort(data.date)}.` });
  };

  const removeEvent = (item) => {
    if (window.confirm(`Delete “${item.title}”?`)) {
      setEvents((prev) => prev.filter((e) => e.id !== item.id));
      setNotice({ type: "success", text: "Event deleted." });
    }
  };

  return (
    <div className="pk-page">
      <div className="pk-container">
        <PageHeader icon={CalendarDays} title="Calendar" text="See classes, deadlines, holidays and events for every batch in one place.">
          <button type="button" className="pk-btn pk-btn-outline pk-btn-dark" onClick={goToday}>Today</button>
          <button type="button" className="pk-btn" onClick={() => setEditing("new")}>
            <Plus size={18} /> Add Event
          </button>
        </PageHeader>

        <Notice notice={notice} onClose={() => setNotice(null)} />
        <Tiles items={tiles} label="Calendar summary" />

        <div className="pk-cal-layout">
          <section className="pk-card" aria-label="Month calendar">
            <div className="pk-cal-bar">
              <div className="pk-cal-nav">
                <button type="button" className="pk-icon-btn" aria-label="Previous month" onClick={() => moveMonth(-1)}>
                  <ChevronLeft size={18} />
                </button>
                <h2 className="pk-cal-title" aria-live="polite">{monthLabel}</h2>
                <button type="button" className="pk-icon-btn" aria-label="Next month" onClick={() => moveMonth(1)}>
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="pk-tabs" role="group" aria-label="Filter by event type">
                {["All", ...TYPES].map((t) => (
                  <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>
                ))}
              </div>
            </div>

            <div className="pk-cal-weekdays" aria-hidden="true">
              {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
            </div>

            <div className="pk-cal-grid">
              {Array.from({ length: cellCount }, (_, i) => {
                const day = i - lead + 1;
                if (day < 1 || day > daysInMonth) {
                  return <div key={i} className="pk-cal-day is-blank" aria-hidden="true" />;
                }
                const iso = toIso(cursor.y, cursor.m, day);
                const list = byDate.get(iso) || [];
                return (
                  <button
                    key={i}
                    type="button"
                    className={`pk-cal-day ${iso === today ? "is-today" : ""} ${iso === selected ? "is-selected" : ""}`}
                    aria-pressed={iso === selected}
                    aria-label={`${formatLong(iso)}, ${list.length} ${list.length === 1 ? "event" : "events"}`}
                    onClick={() => setSelected(iso)}
                  >
                    <span className="pk-cal-num">{day}</span>
                    <span className="pk-cal-chips">
                      {list.slice(0, 2).map((e) => (
                        <span key={e.id} className={`pk-cal-chip pk-t-${slug(e.type)}`}>{e.title}</span>
                      ))}
                    </span>
                    {list.length > 2 && <span className="pk-cal-more">+{list.length - 2} more</span>}
                  </button>
                );
              })}
            </div>

            <div className="pk-legend">
              {TYPES.map((t) => <span key={t}><i className={`pk-t-${slug(t)}`} /> {t}</span>)}
            </div>
          </section>

          <div>
            <section className="pk-card pk-pad" aria-labelledby="cal-day" style={{ marginBottom: 20 }}>
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><Star size={19} /></span>
                  <h2 id="cal-day">{selected === today ? "Today" : formatShort(selected)}</h2>
                </div>
                <button type="button" className="pk-link" onClick={() => setEditing("new")}>Add event</button>
              </div>
              <p className="pk-muted" style={{ marginBottom: 14 }}>{formatLong(selected)}</p>

              {dayEvents.length === 0 ? (
                <Empty>{filter === "All" ? "Nothing planned for this day." : `No ${slug(filter)} events on this day.`}</Empty>
              ) : (
                <ul className="pk-rows">
                  {dayEvents.map((e) => {
                    const Icon = TYPE_ICONS[e.type] || Star;
                    return (
                      <li key={e.id}>
                        <span className={`pk-row-icon pk-t-${slug(e.type)}`} aria-hidden="true"><Icon size={18} /></span>
                        <span className="pk-row-text">
                          <strong>{e.title}</strong>
                          <small>{e.type} &middot; {formatTime(e.time)}</small>
                        </span>
                        <span className="pk-row-actions pk-row-meta">
                          <button type="button" className="pk-icon-btn" aria-label={`Edit ${e.title}`} title="Edit" onClick={() => setEditing(e)}>
                            <Pencil size={16} />
                          </button>
                          <button type="button" className="pk-icon-btn is-danger" aria-label={`Delete ${e.title}`} title="Delete" onClick={() => removeEvent(e)}>
                            <Trash2 size={16} />
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="pk-card pk-pad" aria-labelledby="cal-next">
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><CalendarDays size={19} /></span>
                  <h2 id="cal-next">Coming up</h2>
                </div>
              </div>
              {upcoming.length === 0 ? (
                <p className="pk-muted">No upcoming events.</p>
              ) : (
                <ul className="pk-rows">
                  {upcoming.map((e) => (
                    <li key={e.id}>
                      <span className={`pk-row-icon pk-t-${slug(e.type)}`} aria-hidden="true"><CalendarDays size={18} /></span>
                      <span className="pk-row-text">
                        <strong>{e.title}</strong>
                        <small>{e.type}</small>
                      </span>
                      <span className="pk-row-meta">{formatShort(e.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {editing && (
        <EventForm
          event={editing === "new" ? null : editing}
          initialDate={selected}
          events={events}
          onSave={saveEvent}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Calendar;