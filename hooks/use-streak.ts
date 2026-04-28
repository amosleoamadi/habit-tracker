import { useMemo } from "react";
import { habitUtils, Habit } from "@/lib/habits";

export function useStreak(habit: Habit | null | undefined) {
  const streak = useMemo(() => {
    if (!habit) return 0;
    return habitUtils.calculateStreak(habit);
  }, [habit]);

  const isCompletedToday = useMemo(() => {
    if (!habit) return false;
    return habitUtils.isCompletedToday(habit.id, habit.userId);
  }, [habit]);

  return {
    streak,
    isCompletedToday,
  };
}
