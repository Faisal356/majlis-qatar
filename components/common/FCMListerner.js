// components/FCMListener.js
"use client";
import { messaging } from "@/firebase/firebaseConfig";
import { onMessage } from "firebase/messaging";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const saveLocaleToIndexedDB = async (locale) => {
  const db = await indexedDB.open("app-settings", 1);
  db.onupgradeneeded = () => {
    db.result.createObjectStore("settings");
  };
  return new Promise((resolve) => {
    db.onsuccess = () => {
      const tx = db.result.transaction("settings", "readwrite");
      tx.objectStore("settings").put(locale, "locale");
      tx.oncomplete = resolve;
    };
  });
};

const FCMListener = ({ locale }) => {
  const router = useRouter();

  useEffect(() => {
    // Store locale so service worker can read it later
    saveLocaleToIndexedDB(locale);

    const unsubscribe = onMessage(messaging, (payload) => {

      const { title, body } = payload.notification || {};
      const { type, communityId, postId } = payload.data || {};

      if (Notification.permission === "granted") {
        const notification = new Notification(title || "Notification", {
          body,
          data: { type, communityId, postId, locale }
        });

        notification.onclick = () => {
          switch (type) {
            case "community":
            case "communityJoinApproval":
            case "communityJoin":
            case "communityJoinRequest":
            case "communityJoinCancelled":
              return `/${locale}/communities/${communityId}`;
            case "post":
            case "like":
            case "dislike":
            case "comment":
            case "share":
            case "reply":
              return `/${locale}/post/${postId}`;
            default:
              return `/${locale}/post/${postId}`;
          }
        };
      }
    });

    return () => unsubscribe();
  }, [router, locale]);

  return null;
};

export default FCMListener;
