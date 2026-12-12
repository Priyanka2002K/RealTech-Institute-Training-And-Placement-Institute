/* Simple session helper. The session lives in localStorage so a page
   refresh keeps you logged in. Replace login() with your real API call:
   the backend should return the user's role ("admin" or "student"). */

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

export function login(email) {
  const clean = email.trim().toLowerCase();
  /* Temporary role check until the backend returns a role:
     an email containing "admin" goes to the admin portal. */
  const role = clean.includes("admin") ? "admin" : "student";
  const session = {
    role,
    email: clean,
    name: role === "admin" ? "Admin" : "Administrator", // Replace with real name from backend
  };
  localStorage.setItem(KEY, JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem(KEY);
}