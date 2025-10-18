// public/firebase-messaging-sw.js
/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.4.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.4.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCTAT12AuQL7q6YLI52fvdf_jgZkoIj2c0",
  authDomain: "majlis-50e8c.firebaseapp.com",
  projectId: "majlis-50e8c",
  storageBucket: "majlis-50e8c.firebasestorage.app",
  messagingSenderId: "579817054633",
  appId: "1:579817054633:web:21b1d8712003de6a2624b8",
});

const messaging = firebase.messaging();

async function getSavedLocale() {
  return new Promise((resolve) => {
    const dbRequest = indexedDB.open("app-settings", 1);
    dbRequest.onsuccess = () => {
      const db = dbRequest.result;
      const tx = db.transaction("settings", "readonly");
      const store = tx.objectStore("settings");
      const getReq = store.get("locale");
      getReq.onsuccess = () => resolve(getReq.result || "en");
      getReq.onerror = () => resolve("en");
    };
    dbRequest.onerror = () => resolve("en");
  });
}

// Handle background messages
messaging.onBackgroundMessage(async (payload) => {
  console.log("[firebase-messaging-sw.js] Received background message", payload);

  const { title, body } = payload.notification || {};
  const { type, communityId, postId } = payload.data || {};

  const notificationOptions = {
    body,
    icon: "/firebase-logo.png",
    data: { type, communityId, postId }
  };

  self.registration.showNotification(title || "Notification", notificationOptions);
});

// Handle notification click
self.addEventListener("notificationclick", async (event) => {
  event.notification.close();

  const { type, communityId, postId } = event.notification.data || {};
  const locale = await getSavedLocale();

  let url = `${process.env.NEXT_PUBLIC_BASE_URL}/${locale}`;
  if (type === "community" && communityId) {
    url = `${process.env.NEXT_PUBLIC_BASE_URL}/${locale}/communities/${communityId}`;
  } else if (type === "post" && postId) {
    url = `${process.env.NEXT_PUBLIC_BASE_URL}/${locale}/post/${postId}`;
  }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(url) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
