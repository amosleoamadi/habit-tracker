import { useCallback, useEffect, useState } from "react";
import { authUtils, Session } from "@/lib/auth";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check session on mount
  useEffect(() => {
    const checkSession = () => {
      try {
        const currentSession = authUtils.getSession();
        setSession(currentSession);
      } catch (err) {
        console.error("[v0] Error checking session:", err);
        setError(
          err instanceof Error ? err.message : "Failed to check session",
        );
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  const signup = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await authUtils.createUser(email, password);
      const newSession = await authUtils.loginUser(email, password);
      setSession(newSession);
      return { success: true, session: newSession };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Signup failed";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const newSession = await authUtils.loginUser(email, password);
      setSession(newSession);
      return { success: true, session: newSession };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authUtils.logout();
    setSession(null);
    setError(null);
  }, []);

  return {
    session,
    isLoading,
    error,
    signup,
    login,
    logout,
    isAuthenticated: !!session,
  };
}
