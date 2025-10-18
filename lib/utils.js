// utils/helpers.js (merged everything you pasted)

// ==============================
// OTP Generator
// ==============================
export function generateOtp(length = 6) {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
}

// ==============================
// Arabic Digits & Number Helpers
// ==============================
const arabicDigits = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];

export const toArabicDigits = (numStr) => {
  return numStr.replace(/[0-9]/g, (d) => arabicDigits[d]);
};

// General formatter
export function formatNumber(value, locale = "en", options = {}) {
  if (value == null) return "";
  let formatted = new Intl.NumberFormat(locale, options).format(value);
  return locale === "ar" ? toArabicDigits(formatted) : formatted;
}

// Compact numbers (likes, comments, shares…)
export const formatCompactNumber = (count, locale = "en") => {
  if (!count || count <= 0) return ""; // hide if zero

  if (count >= 1_000_000) {
    const formatted = (count / 1_000_000)
      .toFixed(count % 1_000_000 >= 100_000 ? 0 : 1)
      .replace(/\.0$/, "");
    const suffix = locale === "ar" ? " مليون" : "M";
    return locale === "ar" ? toArabicDigits(formatted + suffix) : formatted + suffix;
  } else if (count >= 1_000) {
    const formatted = (count / 1_000)
      .toFixed(count % 1_000 >= 100 ? 0 : 1)
      .replace(/\.0$/, "");
    const suffix = locale === "ar" ? " ألف" : "K";
    return locale === "ar" ? toArabicDigits(formatted + suffix) : formatted + suffix;
  } else {
    return formatNumber(count, locale);
  }
};

export function formatFileSize(bytes, locale = "en") {
  if (bytes === 0 || !bytes) return "";

  const units = [
    { value: 1024 ** 4, en: "TB", ar: "تيرابايت" },
    { value: 1024 ** 3, en: "GB", ar: "جيجابايت" },
    { value: 1024 ** 2, en: "MB", ar: "ميجابايت" },
    { value: 1024, en: "KB", ar: "كيلوبايت" },
    { value: 1, en: "B", ar: "بايت" },
  ];

  const unit = units.find(u => bytes >= u.value) || units[units.length - 1];
  const size = bytes / unit.value;

  return (
    formatNumber(size, locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) +
    " " +
    (locale.startsWith("ar") ? unit.ar : unit.en)
  );
}

// ==============================
// Time Ago Formatter
// ==============================
export function timeAgo(date, locale = "en") {
  const now = new Date();
  const past = new Date(date);
  const seconds = Math.floor((now - past) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    day: 86400,
    hour: 3600,
    minute: 60,
    second: 1,
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const amount = Math.floor(seconds / secondsInUnit);
    if (amount >= 1) {
      let formatted = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
        -amount,
        unit
      );
      return locale === "ar" ? toArabicDigits(formatted) : formatted;
    }
  }

  return locale === "ar" ? "الآن" : "just now";
}

// ==============================
// Auth Sync Helpers
// ==============================
import useAuthStore from "@/store/useAuthStore";

export const setAndPersistUser = (newUserData) => {
  const flattened = {
    ...newUserData?.userData,
    access_token: newUserData?.access_token,
    refresh_token: newUserData?.refresh_token,
  };

  // ✅ Zustand update
  useAuthStore.getState().setUser(flattened);

  // ✅ localStorage update
  const persisted = JSON.parse(localStorage.getItem("auth-storage"));
  if (persisted?.state) {
    persisted.state.data = flattened;
    localStorage.setItem("auth-storage", JSON.stringify(persisted));
  }
};

// Helper to recursively add a reply to the correct parent
export const insertReplyRecursive = (items, parentId, newReply) => {
  return items.map((item) => {
    if (item._id === parentId) {
      return {
        ...item,
        replies: [newReply, ...(item.replies || [])],
      };
    }
    if (item.replies && item.replies.length > 0) {
      return {
        ...item,
        replies: insertReplyRecursive(item.replies, parentId, newReply),
      };
    }
    return item;
  });
};

// ==============================
// Push Notifications (Firebase)
// ==============================
import { messaging } from "@/firebase/firebaseConfig";
import { getToken } from "firebase/messaging";

export async function requestPermission() {
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_VAPID_KEY,
    });
    console.log('Push token:', token);
    return token;
  } else {
    console.warn('Permission not granted');
    return null;
  }
}

// ==============================
// Media URL Helpers
// ==============================
export const getImageSrc = (community) => {
  if (!community?.iconUrl) return null;
  return community.iconUrl.startsWith("https")
    ? community.iconUrl
    : `${process.env.NEXT_PUBLIC_BASE_URL}${community.iconUrl.startsWith("/") ? "" : "/"}${community.iconUrl}`;
};

export const getMediaUrl = (url, base = process.env.NEXT_PUBLIC_POST_BASE_URL) => {
  return url?.startsWith("https")
    ? url
    : `${base}${url?.startsWith("/") ? "" : "/"}${url}`;
};

