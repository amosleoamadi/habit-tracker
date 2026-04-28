/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import OfflinePage from "@/app/offline/page";
import { useEffect, useState } from "react";

export function ServiceWorkerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      console.log("App is online");
      setIsOnline(true);
    };

    const handleOffline = () => {
      console.log("App is offline");
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    let interval: NodeJS.Timeout;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          console.log("Service Worker registered:", registration);

          interval = setInterval(() => {
            registration.update();
          }, 60000);
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        console.log("Service Worker updated");
      });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <>
      {!isOnline && <OfflinePage />}
      {children}
    </>
  );
}
