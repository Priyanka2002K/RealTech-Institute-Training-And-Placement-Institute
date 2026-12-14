import { useEffect, useState } from "react";
import { getSession } from "./authService";

/* One shared source for the student's profile and photo, so the navbar,
   sidebar and My Profile page always show the same thing. Data is saved
   per user (by email) in localStorage. To connect your backend, replace
   getProfile / saveProfile / getPhoto / savePhoto / removePhoto with API
   calls. Nothing else has to change. */

const EVENT = "realtech-student-profile";
const scope = (base) => `${base}:${getSession()?.email || "guest"}`;
const PROFILE_KEY = () => scope("realtech_student_profile");
const PHOTO_KEY = () => scope("realtech_student_photo");

const defaultProfile = () => ({
  name: getSession()?.name || "Student",
  studentId: "STU012",
  email: getSession()?.email || "student@123.com",
  phone: "9876501234",
  dob: "2004-03-18",
  gender: "Female",
  address: "Pimpri, Pune, Maharashtra",
  guardianName: "Guardian Name",
  guardianPhone: "9876501234",
});

export const initials = (name = "Student") =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function getProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY()));
    if (saved && typeof saved === "object") return { ...defaultProfile(), ...saved };
  } catch {
    /* use the defaults */
  }
  return defaultProfile();
}

/* returns true when saved, false when the browser refused */
export function saveProfile(data) {
  try {
    localStorage.setItem(PROFILE_KEY(), JSON.stringify(data));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

export const getPhoto = () => {
  try {
    return localStorage.getItem(PHOTO_KEY()) || null;
  } catch {
    return null;
  }
};

export function savePhoto(dataUrl) {
  try {
    localStorage.setItem(PHOTO_KEY(), dataUrl);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

export function removePhoto() {
  try {
    localStorage.removeItem(PHOTO_KEY());
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

/* Re-renders whenever the profile or photo changes (this tab or another) */
export function useStudentProfile() {
  const [state, setState] = useState(() => ({
    profile: getProfile(),
    photo: getPhoto(),
  }));

  useEffect(() => {
    const sync = () => setState({ profile: getProfile(), photo: getPhoto() });
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return state;
}