# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: habit-tracker.spec.ts >> Habit Tracker PWA >> should complete login flow
- Location: tests\e2e\habit-tracker.spec.ts:66:3

# Error details

```
TimeoutError: page.waitForURL: Timeout 3000ms exceeded.
=========================== logs ===========================
waiting for navigation to "**/dashboard" until "load"
============================================================
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - img [ref=e6]
      - heading "Welcome Back" [level=1] [ref=e8]
      - paragraph [ref=e9]: Sign in to your account to continue tracking your habits
    - generic [ref=e11]:
      - generic [ref=e12]:
        - generic [ref=e13]: Email Address
        - generic [ref=e14]:
          - textbox "Email Address" [ref=e15]:
            - /placeholder: you@example.com
            - text: test@example.com
          - img [ref=e17]
      - generic [ref=e19]:
        - generic [ref=e21]: Password
        - generic [ref=e22]:
          - textbox "Password" [ref=e23]:
            - /placeholder: ••••••••
            - text: TestPass123
          - button [ref=e24]:
            - img [ref=e25]
        - paragraph [ref=e27]:
          - img [ref=e28]
          - text: Invalid email or password
      - button "Sign In" [ref=e30]
    - paragraph [ref=e31]:
      - text: Don't have an account?
      - button "Sign up" [ref=e32]
  - button "Open Next.js Dev Tools" [ref=e38] [cursor=pointer]:
    - img [ref=e39]
  - alert [ref=e42]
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
  45  |     await page.waitForURL("**/dashboard", { timeout: 3000 });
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
> 88  |     await page.waitForURL("**/dashboard", { timeout: 3000 });
      |                ^ TimeoutError: page.waitForURL: Timeout 3000ms exceeded.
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
  146 |     });
  147 | 
  148 |     await page.goto("/dashboard");
  149 | 
  150 |     // Mark habit complete
  151 |     const checkbox = page.locator(
  152 |       '[data-testid="habit-complete-checkbox"]:first-of-type',
  153 |     );
  154 |     await checkbox.click();
  155 | 
  156 |     // Verify completion state
  157 |     await expect(checkbox).toBeChecked();
  158 | 
  159 |     // Verify streak shows
  160 |     const streak = page.locator('[data-testid="habit-streak"]:first-of-type');
  161 |     await expect(streak).toContainText(/\d+/);
  162 |   });
  163 | 
  164 |   test("should logout user", async ({ page }: any) => {
  165 |     // Set up authenticated session
  166 |     await page.evaluate(() => {
  167 |       const session = {
  168 |         userId: "test_user_123",
  169 |         email: "test@example.com",
  170 |         expiresAt: new Date(
  171 |           Date.now() + 30 * 24 * 60 * 60 * 1000,
  172 |         ).toISOString(),
  173 |       };
  174 |       localStorage.setItem("habit_tracker_session", JSON.stringify(session));
  175 |     });
  176 | 
  177 |     await page.goto("/dashboard");
  178 | 
  179 |     // Click logout
  180 |     await page.click('button:has-text("Logout")');
  181 | 
  182 |     // Should redirect to login
  183 |     await page.waitForURL("**/login", { timeout: 3000 });
  184 |     expect(page.url()).toContain("/login");
  185 |   });
  186 | 
  187 |   test("should persist data after reload", async ({ page }: any) => {
  188 |     // Set up habits
```