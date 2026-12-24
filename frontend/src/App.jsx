import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/* Route guards */
import RoleBasedRoute from "./routes/RoleBasedRoute";

/* Layouts */
import StudentLayout from "./components/Layout/StudentLayout";
import AdminLayout from "./components/Layout/AdminLayout";

/* Auth */
import Welcome from "./pages/Auth/Welcome";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";
import ChangePassword from "./pages/Auth/ChangePassword";
import ExploreCourses from "./pages/Auth/ExploreCourses";

/* Student pages */
import StudentDashboard from "./pages/Student/Dashboard/Dashboard";
import StudentProfile from "./pages/Student/MyProfile/MyProfile";
import StudentCourses from "./pages/Student/MyCourses/MyCourses";
import MyBatch from "./pages/Student/MyBatch/MyBatch";
import StudentFees from "./pages/Student/Fees/Fees";
import StudentStudyMaterial from "./pages/Student/StudyMaterial/StudyMaterial";
import StudentAssignments from "./pages/Student/Assignments/Assignments";
import StudentNotifications from "./pages/Student/Notifications/Notifications";

/* Admin pages */
import AdminDashboard from "./pages/Admin/Dashboard/Dashboard";
import AdminStudents from "./pages/Admin/Students/Students";
import AdminCourses from "./pages/Admin/Courses/Courses";
import AdminBatches from "./pages/Admin/Batches/Batches";
import AdminAttendance from "./pages/Admin/Attendance/Attendance";
import AdminFees from "./pages/Admin/Fees/Fees";
import AdminStudyMaterials from "./pages/Admin/StudyMaterial/StudyMaterial";
import AdminAssignments from "./pages/Admin/Assignments/Assignments";
import AdminCalendar from "./pages/Admin/Calendar/Calendar";
import AdminNotifications from "./pages/Admin/Notifications/Notifications";
import AdminReports from "./pages/Admin/Reports/Reports";
import AdminSettings from "./pages/Admin/Settings/Settings";
import AdminHelp from "./pages/Admin/Help/Help";
import AdminProfile from "./pages/Admin/Profile/Profile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Explore Courses: students only */}
        <Route
          path="/courses"
          element={
            <RoleBasedRoute role="student">
              <ExploreCourses />
            </RoleBasedRoute>
          }
        />

        {/* Student portal */}
        <Route
          path="/student"
          element={
            <RoleBasedRoute role="student">
              <StudentLayout />
            </RoleBasedRoute>
          }
        >
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="courses" element={<StudentCourses />} />
          <Route path="my-batch" element={<MyBatch />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="study-material" element={<StudentStudyMaterial />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="notifications" element={<StudentNotifications />} />
          <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
        </Route>

        {/* Admin portal */}
        <Route
          path="/admin"
          element={
            <RoleBasedRoute role="admin">
              <AdminLayout />
            </RoleBasedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="batches" element={<AdminBatches />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="fees" element={<AdminFees />} />
          <Route path="study-materials" element={<AdminStudyMaterials />} />
          <Route path="assignments" element={<AdminAssignments />} />
          <Route path="calendar" element={<AdminCalendar />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="help" element={<AdminHelp />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        {/* Mandatory student password change */}
        <Route
          path="/student/change-password"
          element={
            <RoleBasedRoute role="student" allowPasswordChange>
              <ChangePassword />
            </RoleBasedRoute>
          }
        />

        {/* Unknown URL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;