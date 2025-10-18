"use client";
import { messaging } from "@/firebase/firebaseConfig";
import { getToken } from "firebase/messaging";
import { useEffect } from "react";

const useFCMToken = () => {
  useEffect(() => {
    const fetchToken = async () => {
      try {
        if (!("serviceWorker" in navigator)) return;

        // Register service worker
        await navigator.serviceWorker.register("/firebase-messaging-sw.js");
        const registration = await navigator.serviceWorker.ready;

        // Get token
        const token = await getToken(messaging, {
          vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
          serviceWorkerRegistration: registration,
        });

        if (token) {
          localStorage.setItem("FCMToken", token);
        } else {
          console.warn("⚠️ No FCM token received.");
        }
      } catch (err) {
        console.error("❌ FCM token error", err);
      }
    };

    fetchToken();
  }, []);
};

export default useFCMToken;
