import { v4 as uuidv4 } from "uuid";

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  color: string;
  frequency: "daily" | "weekly" | "monthly";
  createdAt: string;
  completedDates: string[]; // ISO date strings (YYYY-MM-DD)
}

const HABITS_STORAGE_KEY = "habit_tracker_habits";

export const habitUtils = {
  // Get all habits for a user
  getUserHabits(userId: string): Habit[] {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(HABITS_STORAGE_KEY);
    if (!data) return [];

    const allHabits: Habit[] = JSON.parse(data);
    return allHabits.filter((h) => h.userId === userId);
  },

  // Get single habit by id
  getHabitById(habitId: string, userId: string): Habit | null {
    const habits = this.getUserHabits(userId);
    return habits.find((h) => h.id === habitId) || null;
  },

  // Create new habit
  createHabit(
    userId: string,
    name: string,
    description = "",
    color = "#3b82f6",
    frequency: "daily" | "weekly" | "monthly" = "daily",
  ): Habit {
    const allHabits = this.getAllHabits();

    const habit: Habit = {
      id: uuidv4(),
      userId,
      name,
      description,
      color,
      frequency,
      createdAt: new Date().toISOString(),
      completedDates: [],
    };

    allHabits.push(habit);
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(allHabits));
    return habit;
  },

  // Update habit
  updateHabit(habitId: string, userId: string, updates: Partial<Habit>): Habit {
    const allHabits = this.getAllHabits();
    const habitIndex = allHabits.findIndex(
      (h) => h.id === habitId && h.userId === userId,
    );

    if (habitIndex === -1) {
      throw new Error("Habit not found");
    }

    const habit = allHabits[habitIndex];
    const updated = {
      ...habit,
      ...updates,
      id: habit.id,
      userId: habit.userId,
      createdAt: habit.createdAt,
    };

    allHabits[habitIndex] = updated;
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(allHabits));
    return updated;
  },

  // Delete habit
  deleteHabit(habitId: string, userId: string): void {
    const allHabits = this.getAllHabits();
    const filtered = allHabits.filter(
      (h) => !(h.id === habitId && h.userId === userId),
    );
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(filtered));
  },

  // Mark habit complete for today
  markComplete(habitId: string, userId: string): Habit {
    const today = this.getTodayDate();
    const habit = this.getHabitById(habitId, userId);

    if (!habit) {
      throw new Error("Habit not found");
    }

    if (!habit.completedDates.includes(today)) {
      habit.completedDates.push(today);
    }

    return this.updateHabit(habitId, userId, {
      completedDates: habit.completedDates,
    });
  },

  // Unmark habit for today
  unmarkComplete(habitId: string, userId: string): Habit {
    const today = this.getTodayDate();
    const habit = this.getHabitById(habitId, userId);

    if (!habit) {
      throw new Error("Habit not found");
    }

    habit.completedDates = habit.completedDates.filter((d) => d !== today);
    return this.updateHabit(habitId, userId, {
      completedDates: habit.completedDates,
    });
  },

  // Check if habit is completed today
  isCompletedToday(habitId: string, userId: string): boolean {
    const today = this.getTodayDate();
    const habit = this.getHabitById(habitId, userId);
    return habit ? habit.completedDates.includes(today) : false;
  },

  // Check if habit should be completed based on frequency
  shouldCompleteToday(habit: Habit): boolean {
    const today = new Date();
    const lastCompletedDate = this.getLastCompletedDate(habit);

    if (!lastCompletedDate) {
      return true; // Never completed before, should complete
    }

    switch (habit.frequency) {
      case "daily":
        // Should complete every day
        return true;

      case "weekly":
        // Should complete once per week
        const daysSinceLastComplete = Math.floor(
          (today.getTime() - lastCompletedDate.getTime()) /
            (1000 * 60 * 60 * 24),
        );
        return daysSinceLastComplete >= 7;

      case "monthly":
        // Should complete once per month
        const monthsSinceLastComplete =
          (today.getFullYear() - lastCompletedDate.getFullYear()) * 12 +
          (today.getMonth() - lastCompletedDate.getMonth());
        return monthsSinceLastComplete >= 1;

      default:
        return true;
    }
  },

  // Get last completed date
  getLastCompletedDate(habit: Habit): Date | null {
    if (habit.completedDates.length === 0) return null;

    const sortedDates = [...habit.completedDates].sort();
    const lastDate = sortedDates[sortedDates.length - 1];
    return new Date(lastDate);
  },

  // Calculate current streak based on frequency
  calculateStreak(habit: Habit): number {
    const completedDates = [...habit.completedDates].sort();
    if (completedDates.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if completed today
    const todayStr = this.getTodayDate();
    const hasToday = completedDates.includes(todayStr);

    if (!hasToday) {
      // Check if should have completed today
      const lastDate = new Date(completedDates[completedDates.length - 1]);
      lastDate.setHours(0, 0, 0, 0);

      const daysSinceLastComplete = Math.floor(
        (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      switch (habit.frequency) {
        case "daily":
          if (daysSinceLastComplete > 1) return 0;
          break;
        case "weekly":
          if (daysSinceLastComplete >= 7) return 0;
          break;
        case "monthly":
          const monthsSinceLastComplete =
            (today.getFullYear() - lastDate.getFullYear()) * 12 +
            (today.getMonth() - lastDate.getMonth());
          if (monthsSinceLastComplete >= 1) return 0;
          break;
      }
    }

    // Calculate streak
    const currentDate = new Date(today);
    currentDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(currentDate);

    for (let i = 0; i < completedDates.length; i++) {
      const dateStr = expectedDate.toISOString().split("T")[0];

      if (completedDates.includes(dateStr)) {
        streak++;

        // Move to next expected date based on frequency
        switch (habit.frequency) {
          case "daily":
            expectedDate.setDate(expectedDate.getDate() - 1);
            break;
          case "weekly":
            expectedDate.setDate(expectedDate.getDate() - 7);
            break;
          case "monthly":
            expectedDate.setMonth(expectedDate.getMonth() - 1);
            break;
        }
      } else {
        break;
      }
    }

    return streak;
  },

  // Get today's date as YYYY-MM-DD
  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split("T")[0];
  },

  // Get all habits (internal helper)
  getAllHabits(): Habit[] {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(HABITS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },
};
