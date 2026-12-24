import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit, ChartNoAxesCombined, Coffee, Laptop,
  Megaphone, PenTool, Search, SquareTerminal,
} from "lucide-react";

import logo from "../../assets/logo.png";
import { getSession, homeFor } from "../../services/authService";
import "./ExploreCourses.css";

/* Put your Figma exports in src/assets/courses/ (python.png, web.png ...).
   A card uses its picture if the file exists, otherwise the icon. */
const files = import.meta.glob("../../assets/courses/*.{png,jpg,svg,webp}", {
  eager: true,
  import: "default",
});
const pictureFor = (id) =>
  Object.entries(files).find(([path]) =>
    path.split("/").pop().startsWith(`${id}.`)
  )?.[1];

const CATEGORIES = [
  "All Courses", "Programming", "Web Development", "Data Science",
  "Marketing", "Design", "AI & Machine Learning",
];

const COURSES = [
  { id: "python", title: "Python Programming", category: "Programming", price: 4999, Icon: SquareTerminal, color: "#2f6fa8", bg: "#e2f0f7", text: "Learn Python from scratch and build real-world projects." },
  { id: "web", title: "Web Development", category: "Web Development", price: 6999, Icon: Laptop, color: "#2a4fc4", bg: "#ece7f8", text: "Build responsive websites using HTML, CSS, and JavaScript." },
  { id: "data", title: "Data Analytics", category: "Data Science", price: 5999, Icon: ChartNoAxesCombined, color: "#178a5c", bg: "#e5f4e6", text: "Analyze data and create meaningful insights using industry tools." },
  { id: "ai", title: "AI & Machine Learning", category: "AI & Machine Learning", price: 7999, Icon: BrainCircuit, color: "#5a3fd0", bg: "#f0e8f8", text: "Explore AI concepts and build machine learning models." },
  { id: "uiux", title: "UI/UX Design", category: "Design", price: 4999, Icon: PenTool, color: "#3b3fc0", bg: "#fde8ec", text: "Create user-friendly interfaces and engaging digital experiences." },
  { id: "java", title: "Java Programming", category: "Programming", price: 3999, Icon: Coffee, color: "#e8690c", bg: "#fdefe0", text: "Master Java fundamentals and object-oriented programming." },
  { id: "marketing", title: "Digital Marketing", category: "Marketing", price: 4499, Icon: Megaphone, color: "#1f5fbf", bg: "#e2f1f7", text: "Learn SEO, social media marketing, and online advertising." },
  { id: "graphic", title: "Graphic Design", category: "Design", price: 4499, Icon: PenTool, color: "#17324f", bg: "#fdf0e0", text: "Learn visual design principles and create stunning graphics." },
];

const STORAGE_KEY = "realtech_selected_courses";

const loadAdded = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export default function ExploreCourses() {
  const navigate = useNavigate();
  const session = getSession();
  const storageKey = `${STORAGE_KEY}:${session?.email || session?.userId || "guest"}`;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [added, setAdded] = useState(() => loadAdded(storageKey));

  /* open at the top, even when the link was clicked far down Welcome */
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const search = query.trim().toLowerCase();
  const visible = COURSES.filter(
    (c) =>
      (category === CATEGORIES[0] || c.category === category) &&
      `${c.title} ${c.text}`.toLowerCase().includes(search)
  );

  const toggleCourse = (id) => {
    if (!session) {
      navigate("/login");
      return;
    }
    const next = added.includes(id)
      ? added.filter((x) => x !== id)
      : [...added, id];
    setAdded(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* storage blocked: the choice stays until refresh */
    }
  };

  return (
    <main className="xc-page">
      <header className="xc-hero">
        <Link to="/" className="xc-logo">
          <img src={logo} alt="Real-Tech" />
        </Link>

        <nav className="xc-nav">
          <Link to="/">Home</Link>
          <Link to={session ? homeFor(session.role) : "/login"} className="xc-login">
            {session ? "Login" : "Login"}
          </Link>
        </nav>

        <h1>Explore Courses</h1>
        <p>Find the right course for your career.</p>
      </header>

      <div className="xc-body">
        <label className="xc-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search Course ...."
            aria-label="Search courses"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="xc-chips" role="group" aria-label="Course categories">
          {CATEGORIES.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="xc-empty">No courses found. Try another word or category.</p>
        ) : (
          <ul className="xc-grid">
            {visible.map(({ id, title, text, price, Icon, color, bg }) => {
              const picture = pictureFor(id);
              const isAdded = added.includes(id);
              return (
                <li key={id} className="xc-card">
                  <div className="xc-art" style={{ background: bg, color }}>
                    {picture ? (
                      <img src={picture} alt="" />
                    ) : (
                      <Icon size={60} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                  <div className="xc-foot">
                    <strong>₹{price.toLocaleString("en-IN")}</strong>
                    
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}