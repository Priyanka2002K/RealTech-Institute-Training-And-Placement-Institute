
const SESSION_KEY = "realtech_session";
const CREDENTIALS_KEY = "realtech_demo_credentials";

/* ---------------- HELPERS ---------------- */

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase();

function getCredentials() {
  try {
    const data = JSON.parse(localStorage.getItem(CREDENTIALS_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCredentials(credentials) {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
}

/* ---------------- SESSION ---------------- */

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/* Update existing logged-in user session */
export function updateSession(updates) {
  const currentSession = getSession();

  if (!currentSession) return null;

  const updatedSession = {
    ...currentSession,
    ...updates,
  };

  return saveSession(updatedSession);
}

/* ---------------- ROLE REDIRECTION ---------------- */

export const homeFor = (role) =>
  role === "admin" ? "/admin/dashboard" : "/student/dashboard";

/* ---------------- CREATE STUDENT CREDENTIAL ---------------- */

export function saveStudentCredential(student, temporaryPassword) {
  const userId = normalize(student?.id);
  const email = normalize(student?.email);

  if (!userId || !email || !temporaryPassword) {
    throw new Error(
      "Student User ID, email and temporary password are required."
    );
  }

  const credentials = getCredentials();

  const updated = credentials.filter(
    (item) =>
      normalize(item.userId) !== userId &&
      normalize(item.email) !== email
  );

  updated.push({
    userId,
    email,
    name: student.name || "",
    password: String(temporaryPassword),
    mustChangePassword: true,
  });

  saveCredentials(updated);
}

/* ---------------- LOGIN ---------------- */

export function login(identifier, password) {
  const cleanIdentifier = normalize(identifier);

  if (!cleanIdentifier || !password) {
    throw new Error("Please enter your User ID/email and password.");
  }

  const credentials = getCredentials();

  // Check student credentials first.
  const student = credentials.find(
    (item) =>
      normalize(item.userId) === cleanIdentifier ||
      normalize(item.email) === cleanIdentifier
  );

  if (student) {
    if (student.password !== String(password)) {
      throw new Error("Invalid User ID/email or password.");
    }

    return saveSession({
      role: "student",
      userId: student.userId,
      email: student.email,
      name: student.name,
      mustChangePassword: student.mustChangePassword,
    });
  }

  // DEMO ONLY: Replace with real backend admin authentication.
  if (cleanIdentifier.includes("admin")) {
    return saveSession({
      role: "admin",
      name: "Admin",
      email: cleanIdentifier.includes("@") ? cleanIdentifier : "",
      mustChangePassword: false,
    });
  }

  throw new Error("Invalid User ID/email or password.");
}

/* ---------------- CHANGE STUDENT PASSWORD ---------------- */

export function changeStudentPassword(currentPassword, newPassword) {
  const session = getSession();

  if (!session || session.role !== "student") {
    throw new Error("Please log in as a student.");
  }

  const credentials = getCredentials();

  const index = credentials.findIndex(
    (item) => normalize(item.userId) === normalize(session.userId)
  );

  if (index === -1) {
    throw new Error("Student account not found.");
  }

  if (credentials[index].password !== String(currentPassword)) {
    throw new Error("Your current password is incorrect.");
  }

  if (currentPassword === newPassword) {
    throw new Error("Your new password must be different.");
  }

  credentials[index] = {
    ...credentials[index],
    password: String(newPassword),
    mustChangePassword: false,
  };

  saveCredentials(credentials);

  return saveSession({
    ...session,
    mustChangePassword: false,
  });
}

/* ---------------- DELETE STUDENT CREDENTIAL ---------------- */

export function deleteStudentCredential(userId) {
  const credentials = getCredentials();

  saveCredentials(
    credentials.filter(
      (item) => normalize(item.userId) !== normalize(userId)
    )
  );

  const session = getSession();

  if (
    session?.role === "student" &&
    normalize(session.userId) === normalize(userId)
  ) {
    logout();
  }
}
