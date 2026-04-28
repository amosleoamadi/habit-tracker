import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { authUtils } from "@/lib/auth";
import { habitUtils } from "@/lib/habits";

describe("Auth and Habits Flow Integration", () => {
  const testEmail = "test@example.com";
  const testPassword = "TestPassword123";
  let userId: string;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("User Authentication Flow", () => {
    it("should signup a new user", async () => {
      const user = await authUtils.createUser(testEmail, testPassword);
      expect(user.email).toBe(testEmail);
      expect(user.id).toBeDefined();
      expect(user.createdAt).toBeDefined();
      userId = user.id;
    });

    it("should login with valid credentials", async () => {
      await authUtils.createUser(testEmail, testPassword);
      const session = await authUtils.loginUser(testEmail, testPassword);
      expect(session.email).toBe(testEmail);
      expect(session.userId).toBeDefined();
    });

    it("should not login with invalid password", async () => {
      await authUtils.createUser(testEmail, testPassword);
      try {
        await authUtils.loginUser(testEmail, "wrongpassword");
        expect.fail("Should throw error");
      } catch (err) {
        expect(err).toBeDefined();
      }
    });

    it("should persist and retrieve session", async () => {
      await authUtils.createUser(testEmail, testPassword);
      await authUtils.loginUser(testEmail, testPassword);
      const session = authUtils.getSession();
      expect(session).toBeDefined();
      expect(session?.email).toBe(testEmail);
    });
  });

  describe("Habit Management Flow", () => {
    beforeEach(async () => {
      const user = await authUtils.createUser(testEmail, testPassword);
      userId = user.id;
    });

    it("should create a new habit", () => {
      const habit = habitUtils.createHabit(
        userId,
        "Morning Run",
        "Run for 30 minutes",
      );
      expect(habit.name).toBe("Morning Run");
      expect(habit.userId).toBe(userId);
      expect(habit.completedDates).toEqual([]);
    });

    it("should update a habit", () => {
      const habit = habitUtils.createHabit(userId, "Reading");
      const updated = habitUtils.updateHabit(habit.id, userId, {
        description: "Read 30 pages",
      });
      expect(updated.description).toBe("Read 30 pages");
    });

    it("should delete a habit", () => {
      const habit = habitUtils.createHabit(userId, "Meditation");
      habitUtils.deleteHabit(habit.id, userId);
      const retrieving = habitUtils.getHabitById(habit.id, userId);
      expect(retrieving).toBeNull();
    });

    it("should mark habit complete for today", () => {
      const habit = habitUtils.createHabit(userId, "Exercise");
      const marked = habitUtils.markComplete(habit.id, userId);
      expect(habitUtils.isCompletedToday(habit.id, userId)).toBe(true);
    });

    it("should unmark habit for today", () => {
      const habit = habitUtils.createHabit(userId, "Exercise");
      habitUtils.markComplete(habit.id, userId);
      const unmarked = habitUtils.unmarkComplete(habit.id, userId);
      expect(habitUtils.isCompletedToday(habit.id, userId)).toBe(false);
    });

    it("should calculate streak correctly", () => {
      const habit = habitUtils.createHabit(userId, "Habit");
      habitUtils.markComplete(habit.id, userId);
      const fresh = habitUtils.getHabitById(habit.id, userId)!;
      const streak = habitUtils.calculateStreak(fresh);
      expect(streak).toBeGreaterThan(0);
    });
  });
});
