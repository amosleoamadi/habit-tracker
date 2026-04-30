import { toggleHabitCompletion } from "@/lib/habit-toggle";
import { Habit } from "@/lib/habits";
import { describe, it, expect } from "vitest";

describe("toggleHabitCompletion", () => {
  const mockHabit: Habit = {
    id: "1",
    userId: "user-1",
    name: "Drink Water",
    description: "Drink 8 glasses of water",
    frequency: "daily",
    createdAt: "2024-01-01T00:00:00Z",
    completedDates: ["2024-01-01", "2024-01-02"],
    color: "#efefe",
  };

  it("adds a completion date when the date is not present", () => {
    const result = toggleHabitCompletion(mockHabit, "2024-01-03");
    expect(result.completedDates).toContain("2024-01-03");
    expect(result.completedDates.length).toBe(3);
  });

  it("removes a completion date when the date already exists", () => {
    const result = toggleHabitCompletion(mockHabit, "2024-01-01");
    expect(result.completedDates).not.toContain("2024-01-01");
    expect(result.completedDates.length).toBe(1);
    expect(result.completedDates).toEqual(["2024-01-02"]);
  });

  it("does not mutate the original habit object", () => {
    const originalcompletedDates = [...mockHabit.completedDates];
    toggleHabitCompletion(mockHabit, "2024-01-03");
    expect(mockHabit.completedDates).toEqual(originalcompletedDates);
  });

  it("does not return duplicate completion dates", () => {
    const habitWithDuplicates: Habit = {
      ...mockHabit,
      completedDates: ["2024-01-01", "2024-01-01", "2024-01-02"],
    };
    const result = toggleHabitCompletion(habitWithDuplicates, "2024-01-03");
    const uniqueDates = [...new Set(result.completedDates)];
    expect(result.completedDates).toEqual(uniqueDates);
  });
});
