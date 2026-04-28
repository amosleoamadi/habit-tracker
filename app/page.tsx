"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SplashScreen } from "@/components/splash-screen";
import { useAuth } from "@/hooks/use-auth";

export default function RootPage() {
  const router = useRouter();
  const { session, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      // Keep splash visible for 800-2000ms for testability
      const splashTimer = setTimeout(() => {
        setShowSplash(false);

        // Then redirect based on session
        const redirectTimer = setTimeout(() => {
          if (session) {
            router.replace("/dashboard");
          } else {
            router.replace("/login");
          }
        }, 300); // Small delay for animation

        return () => clearTimeout(redirectTimer);
      }, 800);

      return () => clearTimeout(splashTimer);
    }
  }, [isLoading, session, router]);

  // Show splash screen while loading or transitioning
  if (showSplash || isLoading) {
    return <SplashScreen />;
  }

  // Fallback (shouldn't reach here due to redirects)
  return <SplashScreen />;
}
