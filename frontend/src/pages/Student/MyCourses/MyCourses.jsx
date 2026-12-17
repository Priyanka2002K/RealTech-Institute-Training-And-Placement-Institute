import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Clock,
  Code2,
  Coffee,
  GraduationCap,
  Hourglass,
  Layers,
  Lock,
  Monitor,
  Play,
  RotateCcw,
  Terminal,
  X,
} from "lucide-react";
import fullstackImage from "../../../assets/fullstack-course.png";
import javaImage from "../../../assets/java-course.png";
import pythonImage from "../../../assets/python-course.png";
import "./MyCourses.css";

/* ---------------------------------------------------------
   DATA
   Replace RAW_COURSES with your API response (fetch in
   useEffect). Lessons unlock one after another: the number
   of completed lessons per course is all that is stored, and
   every status on the page is worked out from it:
   before it = Completed, the next one = In Progress,
   the rest = Locked.
--------------------------------------------------------- */

const L = (title, desc) => ({ title, desc });

const RAW_COURSES = [
  {
    id: "fullstack",
    title: "Full Stack Web Development",
    code: "FSWD-01",
    batch: "Batch A",
    Icon: Monitor,
    tone: "fullstack",
    image: fullstackImage,
    modules: [
      {
        name: "Introduction",
        lessons: [
          L("Introduction to Web Development", "Learn the basics of web development and how the web works."),
          L("HTML Fundamentals", "Understand HTML structure and elements."),
          L("CSS Basics", "Learn styling and layout with CSS."),
          L("JavaScript Introduction", "Get started with JavaScript programming."),
          L("Responsive Design", "Make your website mobile friendly."),
        ],
      },
      {
        name: "Frontend Development",
        lessons: [
          L("HTML in Depth", "Forms, tables, media and semantic page structure."),
          L("CSS Layouts", "Build page layouts with Flexbox and Grid."),
          L("JavaScript DOM and Events", "Change the page and respond to user actions."),
          L("React Fundamentals", "Components, props and state in React."),
        ],
      },
      {
        name: "Backend Development",
        lessons: [
          L("Node.js Basics", "Run JavaScript on the server with Node.js."),
          L("Express and Routing", "Create a server and define routes with Express."),
          L("REST API Design", "Design clean endpoints for your application."),
          L("Authentication with JWT", "Sign users in and protect routes with tokens."),
          L("Middleware and Error Handling", "Validate requests and handle errors in one place."),
          L("File Uploads", "Accept and store files sent by users."),
        ],
      },
      {
        name: "Database & Deployment",
        lessons: [
          L("SQL and MongoDB Basics", "Compare relational and document databases."),
          L("Connecting a Database", "Save and read real data from your server."),
          L("Environment Variables", "Keep secrets and settings out of your code."),
          L("Deploying Your App", "Put your project online for everyone to use."),
        ],
      },
      {
        name: "Project Work",
        lessons: [
          L("Project Planning", "Choose a project and plan its pages and features."),
          L("Building the Frontend", "Create the screens of your project."),
          L("Building the Backend", "Create the API that powers your screens."),
          L("Testing and Debugging", "Find and fix problems before you present."),
          L("Final Presentation", "Show your finished project to the trainer."),
        ],
      },
    ],
  },
  {
    id: "java",
    title: "Java Programming",
    code: "FSWD-02",
    batch: "Batch B",
    Icon: Coffee,
    tone: "java",
    image: javaImage,
    modules: [
      {
        name: "Java Basics",
        lessons: [
          L("Introduction to Java", "Set up Java and write your first program."),
          L("Variables and Data Types", "Store and work with different kinds of data."),
          L("Operators and Control Flow", "Make decisions and repeat tasks with code."),
          L("Methods and Arrays", "Group code into methods and store lists of values."),
        ],
      },
      {
        name: "Object Oriented Programming",
        lessons: [
          L("Classes and Objects", "Model real things with classes."),
          L("Inheritance", "Reuse code by extending classes."),
          L("Polymorphism and Interfaces", "Write flexible code that works with many types."),
          L("Exception Handling", "Handle errors without crashing your program."),
        ],
      },
      {
        name: "Collections and Streams",
        lessons: [
          L("Lists and Sets", "Store groups of items with the Collections framework."),
          L("Maps and Iterators", "Look up values by key and loop through collections."),
          L("Lambda Expressions", "Write short, readable functions."),
          L("Streams API", "Filter and transform data with streams."),
        ],
      },
    ],
  },
  {
    id: "python",
    title: "Python Programming",
    code: "FSWD-03",
    batch: "Batch C",
    Icon: Terminal,
    image: pythonImage,
    tone: "python",
    modules: [
      {
        name: "Python Basics",
        lessons: [
          L("Getting Started with Python", "Install Python and run your first script."),
          L("Variables and Operators", "Work with numbers, text and simple calculations."),
          L("Conditions and Loops", "Control the flow of your program."),
          L("Strings and Lists", "Store and change text and collections of values."),
        ],
      },
      {
        name: "Functions and Modules",
        lessons: [
          L("Defining Functions", "Reuse code with functions and arguments."),
          L("Modules and Packages", "Organise code into files and import it."),
          L("Dictionaries and Sets", "Store data as key and value pairs."),
          L("Error Handling", "Catch and handle mistakes with try and except."),
        ],
      },
      {
        name: "Data and Files",
        lessons: [
          L("Reading and Writing Files", "Save data to disk and load it back."),
          L("Working with CSV and JSON", "Read common data formats."),
          L("Introduction to Pandas", "Load, clean and summarise a data table."),
          L("Mini Project", "Combine everything in a small data project."),
        ],
      },
    ],
  },
];

/* Number of lessons each student has completed to begin with */
const INITIAL_PROGRESS = { fullstack: 11, java: 4, python: 3 };

/* Adds global lesson positions and totals once, so the page can
   work with a simple "completed count" per course. */
const COURSES = RAW_COURSES.map((course) => {
  let start = 0;
  const modules = course.modules.map((m, mi) => {
    const lessons = m.lessons.map((lesson, li) => ({
      ...lesson,
      idx: start + li,
      no: li + 1,
      moduleIndex: mi,
    }));
    const next = { ...m, index: mi, start, lessons };
    start += lessons.length;
    return next;
  });
  return { ...course, modules, total: start, flat: modules.flatMap((m) => m.lessons) };
});

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const STORAGE_KEY = "realtech_student_course_progress";

const STATUS_STYLE = {
  Completed: { cls: "good", Icon: Check },
  "In Progress": { cls: "progress", Icon: Play },
  Locked: { cls: "mute", Icon: Lock },
};

const statusOf = (idx, done) =>
  idx < done ? "Completed" : idx === done ? "In Progress" : "Locked";

const percentOf = (done, total) => (total ? Math.floor((done / total) * 100) : 0);

const pad2 = (n) => String(n).padStart(2, "0");

/* the module that holds the lesson the student should do next */
const currentModuleOf = (course, done) =>
  done < course.total ? course.flat[done].moduleIndex : 0;

/* Progress survives a page refresh. Swap these two functions for
   API calls when the backend is ready. */
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      const next = { ...INITIAL_PROGRESS };
      COURSES.forEach((c) => {
        const n = Number(saved[c.id]);
        if (Number.isInteger(n) && n >= 0 && n <= c.total) next[c.id] = n;
      });
      return next;
    }
  } catch {
    /* fall back to the starting progress */
  }
  return INITIAL_PROGRESS;
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the page keeps working in memory */
  }
}

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */


function Thumb({ course, small }) {
  return (
    <span
      className={`mcs-thumb mcs-thumb-${course.tone} ${
        small ? "is-small" : ""
      }`}
    >
      <img
        src={course.image}
        alt={`${course.title} course`}
        className="mcs-thumb-image"
      />
    </span>
  );
}


function Bar({ value, label }) {
  return (
    <span
      className="mcs-bar"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <span className="mcs-bar-fill" style={{ width: `${value}%` }} />
    </span>
  );
}

function Pill({ status }) {
  const { cls, Icon } = STATUS_STYLE[status];
  return (
    <span className={`mcs-pill mcs-pill-${cls}`}>
      <Icon size={12} aria-hidden="true" />
      {status}
    </span>
  );
}

function CourseCard({ course, done, selected, onSelect }) {
  const pct = percentOf(done, course.total);
  return (
    <li>
      <button
        type="button"
        className={`mcs-course ${selected ? "is-selected" : ""}`}
        aria-pressed={selected}
        onClick={() => onSelect(course.id)}
      >
        <span className="mcs-course-top">
          <Thumb course={course} />
          <span className="mcs-course-info">
            <strong>{course.title}</strong>
            <span>Course Code: {course.code}</span>
            <span>Batch: {course.batch}</span>
            <span>Total Lessons: {course.total}</span>
          </span>
        </span>

        <span className="mcs-course-progress">
          <Bar value={pct} label={`${course.title} progress`} />
          <em>{pct}%</em>
        </span>

        <span className="mcs-course-link">
          View Course <ArrowRight size={14} aria-hidden="true" />
        </span>
      </button>
    </li>
  );
}

function LessonModal({ course, lesson, done, onComplete, onUndo, onClose }) {
  const status = statusOf(lesson.idx, done);
  const isCurrent = lesson.idx === done;
  const isLastDone = lesson.idx === done - 1;
  const module = course.modules[lesson.moduleIndex];

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="mcs-modal-overlay" onClick={onClose}>
      <div
        className="mcs-modal"
        role="dialog"
        aria-modal="true"
        aria-label={lesson.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mcs-modal-header">
          <h3>{lesson.title}</h3>
          <button type="button" className="mcs-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <p className="mcs-modal-text">{lesson.desc}</p>

        <dl className="mcs-details">
          <div><dt>Course</dt><dd>{course.title}</dd></div>
          <div><dt>Module</dt><dd>Module {module.index + 1}: {module.name}</dd></div>
          <div><dt>Lesson</dt><dd>{lesson.idx + 1} of {course.total}</dd></div>
          <div><dt>Status</dt><dd><Pill status={status} /></dd></div>
        </dl>

        <div className="mcs-form-actions">
          <button type="button" className="mcs-btn mcs-btn-outline" onClick={onClose}>
            Close
          </button>
          {isLastDone && (
            <button type="button" className="mcs-btn mcs-btn-outline" onClick={onUndo}>
              <RotateCcw size={15} /> Mark as not completed
            </button>
          )}
          {isCurrent && (
            <button type="button" className="mcs-btn" onClick={onComplete}>
              <Check size={16} /> Mark as completed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function MyCourses() {
  const [progress, setProgress] = useState(loadProgress);
  const [selectedId, setSelectedId] = useState(COURSES[0].id);
  const [moduleIdx, setModuleIdx] = useState(null); // null = follow the current lesson
  const [openIdx, setOpenIdx] = useState(null); // lesson shown in the popup
  const [notice, setNotice] = useState(null);

  const topRef = useRef(null);
  const detailRef = useRef(null);

  useEffect(() => saveProgress(progress), [progress]);

  const course = COURSES.find((c) => c.id === selectedId) || null;
  const done = course ? progress[course.id] : 0;
  const activeModule = course
    ? course.modules[moduleIdx ?? currentModuleOf(course, done)]
    : null;
  const openLessonItem = course && openIdx !== null ? course.flat[openIdx] : null;

  const scrollTo = (ref) =>
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );

  const selectCourse = (id) => {
    setSelectedId(id);
    setModuleIdx(null);
    setOpenIdx(null);
    setNotice(null);
    scrollTo(detailRef);
  };

  const backToCourses = () => {
    setSelectedId(null);
    setOpenIdx(null);
    setNotice(null);
    scrollTo(topRef);
  };

  const openLesson = (lesson) => {
    if (statusOf(lesson.idx, done) === "Locked") {
      setNotice({
        type: "error",
        text: `“${lesson.title}” is locked. Finish the lesson before it to unlock this one.`,
      });
      return;
    }
    setNotice(null);
    setOpenIdx(lesson.idx);
  };

  const continueLearning = () => {
    if (done >= course.total) return;
    setModuleIdx(course.flat[done].moduleIndex);
    setNotice(null);
    setOpenIdx(done);
  };

  const completeLesson = () => {
    if (openIdx !== done) return;
    const lesson = course.flat[openIdx];
    const next = course.flat[openIdx + 1];
    setProgress((p) => ({ ...p, [course.id]: openIdx + 1 }));
    setOpenIdx(null);
    setNotice({
      type: "success",
      text: next
        ? `“${lesson.title}” is completed. “${next.title}” is now in progress.`
        : `Congratulations! You have completed ${course.title}.`,
    });
  };

  const undoLesson = () => {
    if (openIdx !== done - 1) return;
    const lesson = course.flat[openIdx];
    setProgress((p) => ({ ...p, [course.id]: openIdx }));
    setOpenIdx(null);
    setNotice({ type: "success", text: `“${lesson.title}” is marked as not completed.` });
  };

  const total = course?.total ?? 0;
  const inProgress = course && done < total ? 1 : 0;
  const stats = course
    ? [
      { Icon: BookOpen, title: "Total Lessons", value: total, tone: "orange" },
      { Icon: CircleCheck, title: "Completed", value: done, tone: "green" },
      { Icon: Clock, title: "In Progress", value: inProgress, tone: "purple" },
      { Icon: Hourglass, title: "Remaining", value: total - done - inProgress, tone: "red" },
    ]
    : [];

  return (
    <div className="mcs-page">
      <div className="mcs-container" ref={topRef}>
        <header className="mcs-head">
          <h1>
            My Courses <GraduationCap size={24} strokeWidth={1.8} aria-hidden="true" />
          </h1>
          <p>Access your enrolled courses and continue learning.</p>
        </header>

        {notice && (
          <div className={`mcs-notice mcs-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <ul className="mcs-courses" aria-label="Your courses">
          {COURSES.map((c) => (
            <CourseCard
              key={c.id}
              course={c}
              done={progress[c.id]}
              selected={c.id === selectedId}
              onSelect={selectCourse}
            />
          ))}
        </ul>

        {!course && (
          <div className="mcs-empty">
            Select a course above to see its modules and lessons.
          </div>
        )}

        {course && (
          <section className="mcs-detail" ref={detailRef} aria-labelledby="mcs-detail-title">
            <button type="button" className="mcs-back" onClick={backToCourses}>
              <ArrowLeft size={15} aria-hidden="true" /> Back to My Courses
            </button>

            <div className="mcs-detail-grid">
              <aside className="mcs-side">
                <div className="mcs-summary">
                  <Thumb course={course} small />
                  <div className="mcs-summary-text">
                    <h2 id="mcs-detail-title">{course.title}</h2>
                    <p>Course Code: {course.code}</p>
                    <p>
                      Batch: {course.batch} &middot; {course.total} Lessons
                    </p>
                  </div>
                </div>

                <div className="mcs-summary-progress">
                  <Bar value={percentOf(done, total)} label={`${course.title} progress`} />
                  <em>{percentOf(done, total)}%</em>
                </div>

                {done < total ? (
                  <button type="button" className="mcs-btn mcs-btn-block" onClick={continueLearning}>
                    <Play size={15} /> Continue learning
                  </button>
                ) : (
                  <p className="mcs-finished">
                    <CircleCheck size={16} aria-hidden="true" /> Course completed
                  </p>
                )}

                <ul className="mcs-modules" aria-label="Modules">
                  {course.modules.map((m) => {
                    const doneInModule = Math.min(Math.max(done - m.start, 0), m.lessons.length);
                    const complete = doneInModule === m.lessons.length;
                    const active = m.index === activeModule.index;
                    return (
                      <li key={m.index}>
                        <button
                          type="button"
                          className={`mcs-module ${active ? "is-active" : ""}`}
                          aria-pressed={active}
                          onClick={() => setModuleIdx(m.index)}
                        >
                          <span className="mcs-module-icon" aria-hidden="true">
                            {complete ? <CircleCheck size={16} /> : <Layers size={16} />}
                          </span>
                          <span className="mcs-module-text">
                            <strong>Module {m.index + 1}: {m.name}</strong>
                            <small>
                              {m.lessons.length} Lessons
                              {doneInModule > 0 && !complete ? ` · ${doneInModule} done` : ""}
                            </small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              <div className="mcs-main">
                <section className="mcs-stats" aria-label="Course progress summary">
                  {stats.map(({ Icon, title, value, tone }) => (
                    <div className="mcs-stat" key={title}>
                      <span className={`mcs-stat-icon tone-${tone}`} aria-hidden="true">
                        <Icon size={18} />
                      </span>
                      <span className="mcs-stat-text">
                        <small>{title}</small>
                        <strong>{value}</strong>
                      </span>
                    </div>
                  ))}
                </section>

                <section className="mcs-lessons-card" aria-labelledby="mcs-lessons-title">
                  <div className="mcs-lessons-head">
                    <h3 id="mcs-lessons-title">Lessons</h3>
                    <span>
                      Module {activeModule.index + 1}: {activeModule.name}
                    </span>
                  </div>

                  <ul className="mcs-lessons">
                    {activeModule.lessons.map((lesson) => {
                      const status = statusOf(lesson.idx, done);
                      const { cls, Icon } = STATUS_STYLE[status];
                      return (
                        <li key={lesson.idx}>
                          <button
                            type="button"
                            className={`mcs-lesson is-${cls}`}
                            aria-disabled={status === "Locked"}
                            onClick={() => openLesson(lesson)}
                          >
                            <span className={`mcs-lesson-icon is-${cls}`} aria-hidden="true">
                              <Icon size={15} />
                            </span>
                            <span className="mcs-lesson-text">
                              <strong>{pad2(lesson.no)}. {lesson.title}</strong>
                              <small>{lesson.desc}</small>
                            </span>
                            <Pill status={status} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>
            </div>
          </section>
        )}
      </div>

      {openLessonItem && (
        <LessonModal
          course={course}
          lesson={openLessonItem}
          done={done}
          onComplete={completeLesson}
          onUndo={undoLesson}
          onClose={() => setOpenIdx(null)}
        />
      )}
    </div>
  );
}

export default MyCourses;