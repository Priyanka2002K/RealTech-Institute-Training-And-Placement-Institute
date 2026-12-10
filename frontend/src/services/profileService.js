import { useEffect, useState } from "react";

/* The admin profile photo is saved in localStorage as a small
   square JPEG, so it survives a page refresh. */

const KEY = "realtech_admin_photo";
const EVENT = "realtech-admin-photo";

export const getPhoto = () => {
  try {
    return localStorage.getItem(KEY) || null;
  } catch {
    return null;
  }
};

/* returns true when saved, false when the browser refused (storage full) */
export function savePhoto(dataUrl) {
  try {
    localStorage.setItem(KEY, dataUrl);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

export function removePhoto() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

/* Crops the picture to a centred square and shrinks it to 256px */
export function fileToAvatar(file, size = 256) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as a picture."));
    };
    img.src = url;
  });
}

/* Re-renders whenever the photo changes (profile page, navbar, other tabs) */
export function usePhoto() {
  const [photo, setPhoto] = useState(getPhoto);
  useEffect(() => {
    const sync = () => setPhoto(getPhoto());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return photo;
}