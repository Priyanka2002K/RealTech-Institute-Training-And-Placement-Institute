import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  GraduationCap,
  Users,
  CalendarDays,
  ClipboardList,
  CreditCard,
  BookOpen,
  Bell,
  LogOut,
} from "lucide-react";

import { getSession, logout } from "../../services/authService";
import "./StudentSidebar.css";

/* every path starts with /student, the same as the routes in App.jsx */
const menuItems = [
  { name: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
  { name: "My Profile", path: "/student/profile", icon: User },
  { name: "My Courses", path: "/student/courses", icon: GraduationCap },
  { name: "My Batches", path: "/student/my-batch", icon: Users },
  { name: "Assignments", path: "/student/assignments", icon: ClipboardList },
  { name: "Fees", path: "/student/fees", icon: CreditCard },
  { name: "Study Material", path: "/student/study-material", icon: BookOpen },
  { name: "Notifications", path: "/student/notifications", icon: Bell },
];

const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function StudentSidebar() {
  const name = getSession()?.name || "Student";

  return (
    <aside className="student-sidebar">
      <div className="sidebar-logo">
        <div className="logo-symbol">R</div>
        <h2>REAL-TECH</h2>
      </div>

      <nav className="sidebar-menu" aria-label="Student navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.name}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="user-avatar">{initials(name)}</div>
          <div className="sidebar-user-info">
            <h4>{name}</h4>
            <p>Student</p>
          </div>
        </div>

        <NavLink
          to="/login"
          className="sidebar-link logout-link"
          title="Logout"
          onClick={logout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </NavLink>
      </div>
    </aside>
  );
}

export default StudentSidebar;