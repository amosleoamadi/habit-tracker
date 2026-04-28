import { Habit } from "./habits";

export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  // Create a new completions array to avoid mutation
  let newCompletions = [...habit.completedDates];

  if (newCompletions.includes(date)) {
    // Remove the date if it exists
    newCompletions = newCompletions.filter((d) => d !== date);
  } else {
    // Add the date if it doesn't exist
    newCompletions.push(date);
  }

  // Remove duplicates by converting to Set and back
  const uniqueCompletions = Array.from(new Set(newCompletions));

  // Return new habit object without mutating the original
  return {
    ...habit,
    completedDates: uniqueCompletions,
  };
}
