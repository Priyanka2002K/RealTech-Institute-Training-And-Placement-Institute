import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  GraduationCap,
  Users,
  ClipboardList,
  CreditCard,
  BookOpen,
  Bell,
  LogOut,
} from "lucide-react";

import logo from "../../assets/logo.png";
import { logout } from "../../services/authService";
import { initials, useStudentProfile } from "../../services/studentProfileService";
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

function StudentSidebar() {
  const navigate = useNavigate();
  const { profile, photo } = useStudentProfile();

  /* clear the session first, otherwise the login page sends you back in */
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="student-sidebar">
      <Link
        to="/student/dashboard"
        className="sidebar-logo"
        aria-label="Real-Tech, go to dashboard"
      >
        <img src={logo} alt="Real-Tech" className="sidebar-logo-img" />
        <span className="logo-symbol" aria-hidden="true">R</span>
      </Link>

      <nav className="sidebar-menu" aria-label="Student navigation">
        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={name}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} aria-hidden="true" />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link to="/student/profile" className="sidebar-user" title="Open your profile">
          <div className="user-avatar">
            {photo ? <img src={photo} alt="" /> : initials(profile.name)}
          </div>
          <div className="sidebar-user-info">
            <h4>{profile.name}</h4>
            <p>Student</p>
          </div>
        </Link>

        <button
          type="button"
          className="sidebar-link logout-link"
          title="Logout"
          onClick={handleLogout}
        >
          <LogOut size={19} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default StudentSidebar;