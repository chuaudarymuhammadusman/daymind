import { test, expect, type Page } from "@playwright/test";
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first();
const click = (page: Page) => async (s: string) => btn(page, s).click();
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(btn(page, "Add task")).toBeVisible();
});
test("tasks, fixed blocks, persistence and offline relaunch", async ({
  page,
  context,
}) => {
  const tap = click(page);
  await tap("Add task");
  await page.getByLabel("Task name").fill("Finish lab report");
  await page.getByLabel("Time", { exact: true }).fill("13:30");
  await tap("Save task");
  await expect(page.getByText(/overlaps another/)).toBeVisible();
  await page.getByLabel("Time", { exact: true }).fill("12:10");
  await tap("Save task");
  await tap("Calendar");
  await tap("Month");
  await tap("Finish lab report");
  await page.getByLabel("Task name").fill("Submit lab report");
  await tap("Save task");
  await tap("Complete Submit lab report");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await tap("Tasks");
  await tap("Done");
  await tap("Submit lab report");
  await tap("Delete task");
  await tap("Confirm deletion");
  await expect(btn(page, "Submit lab report")).toHaveCount(0);
});
test("review, discard and apply drafts and schedules", async ({ page }) => {
  const tap = click(page);
  await tap("Assistant");
  await page
    .getByLabel("Brain dump")
    .fill("Math 15 min, Slides tomorrow 1 hour!");
  await tap("Review tasks");
  await tap("Edit text");
  await tap("Tasks");
  await expect(btn(page, "Slides")).toHaveCount(0);
  await tap("Assistant");
  await tap("Review tasks");
  await tap("Save tasks");
  await expect(btn(page, "Slides")).toBeVisible();
  await tap("Home");
  await tap("Plan my day");
  await tap("Close");
  await tap("Assistant");
  await tap("Rescue my day");
  await tap("Apply schedule");
  await expect(btn(page, "Month")).toBeVisible();
});
test("navigation, notes, focus and language on small phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 690 });
  const tap = click(page);
  await tap("Menu");
  await tap("Notes");
  await tap("New note");
  await page.getByLabel("Text", { exact: true }).fill("Chapter 8");
  await tap("Save");
  await expect(btn(page, "Chapter 8")).toBeVisible();
  await tap("Home");
  await tap("Menu");
  await tap("Focus");
  await tap("Start");
  await tap("Pause");
  await tap("Resume");
  await tap("Reset");
  await tap("Profile");
  await tap("Settings");
  await tap("Light");
  await tap("简体中文");
  await page.reload();
  await expect(btn(page, "日历")).toBeVisible();
  await tap("日历");
  await tap("月");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
test("every sidebar destination and guest reset", async ({ page }) => {
  await page.setViewportSize({ width: 1240, height: 870 });
  const tap = click(page);
  for (const n of [
    "Tasks",
    "Calendar",
    "Assistant",
    "Profile",
    "Notes",
    "Reminders",
    "Focus",
    "History",
    "Memory",
    "Insights",
    "About",
    "Settings",
  ])
    await tap(n);
  await tap("Manage local data");
  await tap("Start empty");
  await tap("Erase and continue");
  await expect(page.getByText("All clear!")).toBeVisible();
});
test("respect motion settings and follow device colors", async ({ page }) => {
  const tap = click(page);
  const transform = () =>
    page
      .getByTestId("companion")
      .evaluate((el) => getComputedStyle(el).transform);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const start = await transform();
  await expect.poll(transform).not.toBe(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(350);
  const still = await transform();
  await page.waitForTimeout(450);
  expect(await transform()).toEqual(still);
  await tap("Profile");
  await tap("Settings");
  await tap("System");
  await tap("Home");
  await page.emulateMedia({ colorScheme: "light" });
  const color = () =>
    page
      .getByText("DayMind", { exact: true })
      .first()
      .evaluate((el) => getComputedStyle(el).color);
  await expect.poll(color).toBe("rgb(23, 35, 57)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(color).toBe("rgb(242, 246, 255)");
});
test("one-minute focus session records exactly once", async ({ page }) => {
  const tap = click(page);
  await page.clock.install();
  await tap("Menu");
  await tap("Focus");
  await tap("1 min");
  await tap("Start");
  await page.clock.fastForward(62500);
  await expect(page.getByText("Focus complete")).toBeVisible();
  await tap("Insights");
  await expect(page.getByText("1 min of focus")).toBeVisible();
  await page.reload();
  await tap("Profile");
  await tap("Insights");
  await expect(page.getByText("1 min of focus")).toBeVisible();
});
