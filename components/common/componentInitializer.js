"use client";

import { useEffect } from "react";
import useSocketStore from "@/store/useSocketStore";
import useActionStore from "@/store/useActionStore";
import { useTranslations } from "use-intl";
import useFCMToken from "@/hooks/useFCMToken";

export default function ComponentInitializer() {
  const { connectSocket, socket, isConnected } = useSocketStore();
  const listenToSocketUpdates = useActionStore((state) => state.listenToSocketUpdates);
  const setTranslator = useActionStore((state) => state.setTranslator);
  const t = useTranslations();

  // Connect socket
  useEffect(() => {
    connectSocket();
  }, [connectSocket]);

  // Listen once connected
  useEffect(() => {
    if (isConnected && socket) {
      listenToSocketUpdates();
    }
  }, [isConnected, socket, listenToSocketUpdates]);

  // Pass translator into store
  useEffect(() => {
    setTranslator(t);
  }, [t, setTranslator]);

  // Handle FCM token logic
  useFCMToken();

  return null;
}
