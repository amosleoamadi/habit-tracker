import { useCallback, useState, useEffect } from "react";
import { habitUtils, Habit } from "@/lib/habits";

export function useHabits(userId: string | undefined) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load habits when userId becomes available
  const loadHabits = useCallback(() => {
    if (!userId) {
      setHabits([]);
      setIsLoading(false);
      return;
    }

    try {
      const userHabits = habitUtils.getUserHabits(userId);
      console.log("Loading habits for user:", userId, userHabits);
      setHabits(userHabits);
      setError(null);
    } catch (err) {
      console.error("Error loading habits:", err);
      setError(err instanceof Error ? err.message : "Failed to load habits");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Load habits when userId changes or becomes available
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadHabits();
  }, [loadHabits]);

  const refreshHabits = useCallback(() => {
    setIsLoading(true);
    loadHabits();
  }, [loadHabits]);

  const createHabit = useCallback(
    (
      name: string,
      description?: string,
      color?: string,
      frequency: "daily" | "weekly" | "monthly" = "daily",
    ) => {
      if (!userId) {
        setError("Not authenticated");
        return null;
      }

      try {
        setError(null);
        const newHabit = habitUtils.createHabit(
          userId,
          name,
          description,
          color,
          frequency,
        );
        setHabits((prev) => [...prev, newHabit]);
        return newHabit;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create habit";
        setError(message);
        return null;
      }
    },
    [userId],
  );

  const updateHabit = useCallback(
    (habitId: string, updates: Partial<Habit>) => {
      if (!userId) {
        setError("Not authenticated");
        return null;
      }

      try {
        setError(null);
        const updated = habitUtils.updateHabit(habitId, userId, updates);
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update habit";
        setError(message);
        return null;
      }
    },
    [userId],
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      if (!userId) {
        setError("Not authenticated");
        return false;
      }

      try {
        setError(null);
        habitUtils.deleteHabit(habitId, userId);
        setHabits((prev) => prev.filter((h) => h.id !== habitId));
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to delete habit";
        setError(message);
        return false;
      }
    },
    [userId],
  );

  const markComplete = useCallback(
    (habitId: string) => {
      if (!userId) {
        setError("Not authenticated");
        return null;
      }

      try {
        setError(null);
        const updated = habitUtils.markComplete(habitId, userId);
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to mark complete";
        setError(message);
        return null;
      }
    },
    [userId],
  );

  const unmarkComplete = useCallback(
    (habitId: string) => {
      if (!userId) {
        setError("Not authenticated");
        return null;
      }

      try {
        setError(null);
        const updated = habitUtils.unmarkComplete(habitId, userId);
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to unmark complete";
        setError(message);
        return null;
      }
    },
    [userId],
  );

  return {
    habits,
    isLoading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    markComplete,
    unmarkComplete,
    refreshHabits,
  };
}
