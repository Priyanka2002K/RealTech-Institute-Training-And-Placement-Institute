/* Simple session helper. The session lives in localStorage so a page
   refresh keeps you logged in. Replace login() with your real API call:
   the backend should return the user's role ("admin" or "student")
   and the user's real name. */

const KEY = "realtech_session";

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

/* Where each role lands after login */
export const homeFor = (role) =>
  role === "admin" ? "/admin/dashboard" : "/student/dashboard";

/* "rahul.sharma@x.com" -> "Rahul Sharma" (temporary, until the backend sends a name) */
const nameFromEmail = (email) =>
  email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || "Student";

export function login(email) {
  const clean = email.trim().toLowerCase();
  /* Temporary role check until the backend returns a role:
     an email containing "admin" goes to the admin portal. */
  const role = clean.includes("admin") ? "admin" : "student";
  const session = {
    role,
    email: clean,
    name: role === "admin" ? "Admin" : nameFromEmail(clean), // replace with real name from backend
  };
  localStorage.setItem(KEY, JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem(KEY);
}
/* Update existing logged-in user session */
export function updateSession(updates) {
  const currentSession = getSession();

  if (!currentSession) return null;

  const updatedSession = {
    ...currentSession,
    ...updates,
  };

  localStorage.setItem(KEY, JSON.stringify(updatedSession));

  return updatedSession;
}