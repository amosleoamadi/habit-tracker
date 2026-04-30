# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: habit-tracker.spec.ts >> Habit Tracker PWA >> should redirect to dashboard when authenticated
- Location: tests\e2e\habit-tracker.spec.ts:29:3

# Error details

```
TimeoutError: page.waitForURL: Timeout 3000ms exceeded.
=========================== logs ===========================
waiting for navigation to "**/dashboard" until "load"
  navigated to "http://localhost:3000/login"
============================================================
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]:
    - img [ref=e8]
  - alert [ref=e11]
  - generic [ref=e13]:
    - generic [ref=e14]:
      - img [ref=e16]
      - heading "Welcome Back" [level=1] [ref=e18]
      - paragraph [ref=e19]: Sign in to your account to continue tracking your habits
    - generic [ref=e21]:
      - generic [ref=e22]:
        - generic [ref=e23]: Email Address
        - textbox "Email Address" [ref=e25]:
          - /placeholder: you@example.com
      - generic [ref=e26]:
        - generic [ref=e28]: Password
        - generic [ref=e29]:
          - textbox "Password" [ref=e30]:
            - /placeholder: ••••••••
          - button [ref=e31]:
            - img [ref=e32]
      - button "Sign In" [ref=e34]
    - paragraph [ref=e35]:
      - text: Don't have an account?
      - button "Sign up" [ref=e36]
```

# Test source

```ts
  1   | /* eslint-disable @typescript-eslint/no-explicit-any */
  2   | import { test, expect } from "@playwright/test";
  3   | 
  4   | test.describe("Habit Tracker PWA", () => {
  5   |   test.beforeEach(async ({ page }: any) => {
  6   |     // Clear storage before each test
  7   |     await page.context().clearCookies();
  8   |     await page.addInitScript(() => {
  9   |       window.localStorage.clear();
  10  |     });
  11  |     await page.goto("/");
  12  |   });
  13  | 
  14  |   test("should show splash screen on root route", async ({ page }: any) => {
  15  |     await page.goto("/");
  16  |     const splashScreen = page.locator('[data-testid="splash-screen"]');
  17  |     await expect(splashScreen).toBeVisible();
  18  |   });
  19  | 
  20  |   test("should redirect to login when not authenticated", async ({
  21  |     page,
  22  |   }: any) => {
  23  |     await page.goto("/");
  24  |     // Wait for splash and redirect
  25  |     await page.waitForURL("**/login", { timeout: 3000 });
  26  |     expect(page.url()).toContain("/login");
  27  |   });
  28  | 
  29  |   test("should redirect to dashboard when authenticated", async ({
  30  |     page,
  31  |   }: any) => {
  32  |     // Manually set session to simulate being logged in
  33  |     await page.evaluate(() => {
  34  |       const session = {
  35  |         userId: "test_user_123",
  36  |         email: "test@example.com",
  37  |         expiresAt: new Date(
  38  |           Date.now() + 30 * 24 * 60 * 60 * 1000,
  39  |         ).toISOString(),
  40  |       };
  41  |       localStorage.setItem("habit_tracker_session", JSON.stringify(session));
  42  |     });
  43  |     await page.goto("/");
  44  |     // Wait for redirect to dashboard
> 45  |     await page.waitForURL("**/dashboard", { timeout: 3000 });
      |                ^ TimeoutError: page.waitForURL: Timeout 3000ms exceeded.
  46  |     expect(page.url()).toContain("/dashboard");
  47  |   });
  48  | 
  49  |   test("should complete signup flow", async ({ page }: any) => {
  50  |     await page.goto("/signup");
  51  | 
  52  |     // Fill form
  53  |     await page.fill('input[name="fullName"]', "Test User");
  54  |     await page.fill('input[name="email"]', "newuser@example.com");
  55  |     await page.fill('input[name="password"]', "TestPass123");
  56  |     await page.fill('input[name="confirmPassword"]', "TestPass123");
  57  | 
  58  |     // Submit
  59  |     await page.click('button[type="submit"]');
  60  | 
  61  |     // Should show success or redirect to dashboard
  62  |     await page.waitForURL("**/dashboard", { timeout: 3000 });
  63  |     expect(page.url()).toContain("/dashboard");
  64  |   });
  65  | 
  66  |   test("should complete login flow", async ({ page }: any) => {
  67  |     // First create a user
  68  |     await page.evaluate(() => {
  69  |       const users = [
  70  |         {
  71  |           id: "test_user_123",
  72  |           email: "test@example.com",
  73  |           passwordHash: "$2a$10$mock_hash",
  74  |           createdAt: new Date().toISOString(),
  75  |         },
  76  |       ];
  77  |       localStorage.setItem("habit_tracker_users", JSON.stringify(users));
  78  |     });
  79  | 
  80  |     await page.goto("/login");
  81  | 
  82  |     // Fill and submit form
  83  |     await page.fill('input[name="email"]', "test@example.com");
  84  |     await page.fill('input[name="password"]', "TestPass123");
  85  |     await page.click('button[type="submit"]');
  86  | 
  87  |     // Should redirect to dashboard
  88  |     await page.waitForURL("**/dashboard", { timeout: 3000 });
  89  |     expect(page.url()).toContain("/dashboard");
  90  |   });
  91  | 
  92  |   test("should create, view, and delete a habit", async ({ page }: any) => {
  93  |     // Set up authenticated session
  94  |     await page.evaluate(() => {
  95  |       const session = {
  96  |         userId: "test_user_123",
  97  |         email: "test@example.com",
  98  |         expiresAt: new Date(
  99  |           Date.now() + 30 * 24 * 60 * 60 * 1000,
  100 |         ).toISOString(),
  101 |       };
  102 |       localStorage.setItem("habit_tracker_session", JSON.stringify(session));
  103 |     });
  104 | 
  105 |     await page.goto("/dashboard");
  106 | 
  107 |     // Create habit
  108 |     await page.click('button:has-text("Create Habit")');
  109 |     await page.fill('input[placeholder*="habit name"]', "Morning Exercise");
  110 |     await page.fill("textarea", "Run for 30 minutes");
  111 |     await page.click('button:has-text("Save")');
  112 | 
  113 |     // Verify habit appears
  114 |     await expect(page.locator("text=Morning Exercise")).toBeVisible();
  115 | 
  116 |     // Delete habit
  117 |     await page.click('[data-testid="habit-delete-button"]:first-of-type');
  118 |     await page.click('button:has-text("Delete")');
  119 | 
  120 |     // Verify habit is removed
  121 |     await expect(page.locator("text=Morning Exercise")).not.toBeVisible();
  122 |   });
  123 | 
  124 |   test("should mark habit complete and show streak", async ({ page }: any) => {
  125 |     // Set up authenticated session with a habit
  126 |     await page.evaluate(() => {
  127 |       const session = {
  128 |         userId: "test_user_123",
  129 |         email: "test@example.com",
  130 |         expiresAt: new Date(
  131 |           Date.now() + 30 * 24 * 60 * 60 * 1000,
  132 |         ).toISOString(),
  133 |       };
  134 |       const habits = [
  135 |         {
  136 |           id: "habit_123",
  137 |           userId: "test_user_123",
  138 |           name: "Daily Habit",
  139 |           completedDates: [],
  140 |           createdAt: new Date().toISOString(),
  141 |           color: "#3b82f6",
  142 |         },
  143 |       ];
  144 |       localStorage.setItem("habit_tracker_session", JSON.stringify(session));
  145 |       localStorage.setItem("habit_tracker_habits", JSON.stringify(habits));
```