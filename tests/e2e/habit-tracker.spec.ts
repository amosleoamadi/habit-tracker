/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect } from "@playwright/test";

test.describe("Habit Tracker PWA", () => {
  test.beforeEach(async ({ page }: any) => {
    // Clear storage before each test
    await page.context().clearCookies();
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    await page.goto("/");
  });

  test("should show splash screen on root route", async ({ page }: any) => {
    await page.goto("/");
    const splashScreen = page.locator('[data-testid="splash-screen"]');
    await expect(splashScreen).toBeVisible();
  });

  test("should redirect to login when not authenticated", async ({
    page,
  }: any) => {
    await page.goto("/");
    // Wait for splash and redirect
    await page.waitForURL("**/login", { timeout: 3000 });
    expect(page.url()).toContain("/login");
  });

  test("should redirect to dashboard when authenticated", async ({
    page,
  }: any) => {
    // Manually set session to simulate being logged in
    await page.evaluate(() => {
      const session = {
        userId: "test_user_123",
        email: "test@example.com",
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      localStorage.setItem("habit_tracker_session", JSON.stringify(session));
    });
    await page.goto("/");
    // Wait for redirect to dashboard
    await page.waitForURL("**/dashboard", { timeout: 3000 });
    expect(page.url()).toContain("/dashboard");
  });

  test("should complete signup flow", async ({ page }: any) => {
    await page.goto("/signup");

    // Fill form
    await page.fill('input[name="fullName"]', "Test User");
    await page.fill('input[name="email"]', "newuser@example.com");
    await page.fill('input[name="password"]', "TestPass123");
    await page.fill('input[name="confirmPassword"]', "TestPass123");

    // Submit
    await page.click('button[type="submit"]');

    // Should show success or redirect to dashboard
    await page.waitForURL("**/dashboard", { timeout: 3000 });
    expect(page.url()).toContain("/dashboard");
  });

  test("should complete login flow", async ({ page }: any) => {
    // First create a user
    await page.evaluate(() => {
      const users = [
        {
          id: "test_user_123",
          email: "test@example.com",
          passwordHash: "$2a$10$mock_hash",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("habit_tracker_users", JSON.stringify(users));
    });

    await page.goto("/login");

    // Fill and submit form
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('input[name="password"]', "TestPass123");
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await page.waitForURL("**/dashboard", { timeout: 3000 });
    expect(page.url()).toContain("/dashboard");
  });

  test("should create, view, and delete a habit", async ({ page }: any) => {
    // Set up authenticated session
    await page.evaluate(() => {
      const session = {
        userId: "test_user_123",
        email: "test@example.com",
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      localStorage.setItem("habit_tracker_session", JSON.stringify(session));
    });

    await page.goto("/dashboard");

    // Create habit
    await page.click('button:has-text("Create Habit")');
    await page.fill('input[placeholder*="habit name"]', "Morning Exercise");
    await page.fill("textarea", "Run for 30 minutes");
    await page.click('button:has-text("Save")');

    // Verify habit appears
    await expect(page.locator("text=Morning Exercise")).toBeVisible();

    // Delete habit
    await page.click('[data-testid="habit-delete-button"]:first-of-type');
    await page.click('button:has-text("Delete")');

    // Verify habit is removed
    await expect(page.locator("text=Morning Exercise")).not.toBeVisible();
  });

  test("should mark habit complete and show streak", async ({ page }: any) => {
    // Set up authenticated session with a habit
    await page.evaluate(() => {
      const session = {
        userId: "test_user_123",
        email: "test@example.com",
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      const habits = [
        {
          id: "habit_123",
          userId: "test_user_123",
          name: "Daily Habit",
          completedDates: [],
          createdAt: new Date().toISOString(),
          color: "#3b82f6",
        },
      ];
      localStorage.setItem("habit_tracker_session", JSON.stringify(session));
      localStorage.setItem("habit_tracker_habits", JSON.stringify(habits));
    });

    await page.goto("/dashboard");

    // Mark habit complete
    const checkbox = page.locator(
      '[data-testid="habit-complete-checkbox"]:first-of-type',
    );
    await checkbox.click();

    // Verify completion state
    await expect(checkbox).toBeChecked();

    // Verify streak shows
    const streak = page.locator('[data-testid="habit-streak"]:first-of-type');
    await expect(streak).toContainText(/\d+/);
  });

  test("should logout user", async ({ page }: any) => {
    // Set up authenticated session
    await page.evaluate(() => {
      const session = {
        userId: "test_user_123",
        email: "test@example.com",
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      localStorage.setItem("habit_tracker_session", JSON.stringify(session));
    });

    await page.goto("/dashboard");

    // Click logout
    await page.click('button:has-text("Logout")');

    // Should redirect to login
    await page.waitForURL("**/login", { timeout: 3000 });
    expect(page.url()).toContain("/login");
  });

  test("should persist data after reload", async ({ page }: any) => {
    // Set up habits
    await page.evaluate(() => {
      const session = {
        userId: "test_user_123",
        email: "test@example.com",
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      const habits = [
        {
          id: "habit_123",
          userId: "test_user_123",
          name: "Persistent Habit",
          completedDates: [],
          createdAt: new Date().toISOString(),
          color: "#3b82f6",
        },
      ];
      localStorage.setItem("habit_tracker_session", JSON.stringify(session));
      localStorage.setItem("habit_tracker_habits", JSON.stringify(habits));
    });

    await page.goto("/dashboard");

    // Verify habit is visible
    await expect(page.locator("text=Persistent Habit")).toBeVisible();

    // Reload page
    await page.reload();

    // Habit should still be visible
    await expect(page.locator("text=Persistent Habit")).toBeVisible();
  });

  test("should work offline with cached app shell", async ({ page }: any) => {
    // First load the app online
    await page.goto("/dashboard");

    // Go offline
    await page.context().setOffline(true);

    // Should still show cached content
    await page.reload();
    await expect(page).not.toHaveURL(/offline/);
  });
});
