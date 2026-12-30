import { test, expect, type Page } from "@playwright/test";
function tap(page: Page) {
  return (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
}
test("launch, local greeting, question, name edit and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/launch.html");
  const press = tap(page);
  await page.getByLabel("Your name (optional)").fill("Ari");
  await press("Save name");
  await press("Assistant");
  await expect(page.getByText("Hey, Ari!")).toBeVisible();
  await expect(page.getByTestId("wave")).toHaveCount(0);
  await press("Ask");
  await expect(page.getByTestId("answer")).toContainText("I can check");
  await page.getByLabel("Ask DayMind").fill("How to set a remider?");
  await press("Ask");
  await expect(page.getByTestId("answer")).toContainText("Background");
  await press("Profile");
  await page.getByLabel("Your name (optional)").fill("Sam");
  await press("Save name");
  await page.reload();
  await press("Assistant");
  await expect(page.getByText("Hey, Sam!")).toBeVisible();
});
test("empty planner, appointments, draft edits, approval and undo", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 10, 20, 8, 30) });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/launch.html");
  const press = tap(page);
  await press("Skip");
  await press("Profile");
  await press("Start with a clean planner");
  await press("Start empty");
  await press("Erase and continue");
  await press("Plan my day");
  await expect(page.getByText("What do you need to do today?")).toBeVisible();
  await press("Add appointment");
  await page.getByLabel("Task name").fill("Dentist");
  await page.getByLabel("Time", { exact: true }).fill("12:40");
  await press("Save task");
  await press("Assistant");
  await page.getByLabel("Brain dump").fill("Paper 40 min!, Laundry 20 min");
  await press("Review tasks");
  await press("Save tasks");
  await press("Home");
  await press("Plan my day");
  await expect(page.getByText(/Overlaps a meal/)).toBeVisible();
  await press("Day settings");
  await page.getByLabel("Lunch", { exact: true }).fill("13:30");
  await expect(page.getByText(/Overlaps a meal/)).toHaveCount(0);
  await press("Move down Paper");
  await press("Edit");
  await page.getByLabel("Minutes", { exact: true }).fill("25");
  await press("Remind at start");
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("daymind.v1")!));
  expect((await read()).notes).toHaveLength(0);
  await press("Apply schedule");
  await expect.poll(async () => (await read()).notes.length).toBe(1);
  const saved = await read();
  expect(saved.routine.lunch).toBe(810);
  expect(saved.tasks.map((t: { start: number }) => t.start)).toEqual([
    760, 540, 510,
  ]);
  await press("Undo schedule");
  await expect.poll(async () => (await read()).notes.length).toBe(0);
  expect((await read()).tasks.map((t: { start: number }) => t.start)).toEqual([
    760,
    null,
    null,
  ]);
  await press("Dentist");
  await page.getByLabel("Time", { exact: true }).fill("13:10");
  await press("Save task");
  await expect(page.getByText("Change this fixed appointment?")).toBeVisible();
  await press("Back to task");
  await press("Close");
  expect((await read()).tasks[0].start).toBe(760);
});
test("small screen theme persistence, accessible picker, widgets, reset and local export", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 710 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/launch.html");
  const press = tap(page);
  await press("Skip");
  await press("Profile");
  await press("Theme Studio");
  await press("Minimal");
  await press("Rose");
  await press("Background");
  await page.getByLabel("Background HEX").fill("#9f172a");
  await press("116%");
  await press("Solid");
  await press("Daily plan");
  await press("Slow drift");
  await press("Close");
  await page.reload();
  await expect(page.getByTestId("scene-night")).toBeVisible();
  await expect(page.getByText("Today’s plan")).toHaveCount(0);
  await expect(page.getByTestId("wallpaper-drift")).toHaveCount(0);
  await press("Profile");
  await press("Settings");
  const download = page.waitForEvent("download");
  await press("Export my data");
  const file = await download;
  const { readFileSync } = await import("node:fs");
  const saved = JSON.parse(readFileSync(await file.path(), "utf8"));
  expect(saved.studio.custom.bg).toBe("#9f172a");
  expect(saved.studio.scale).toBe(1.16);
  expect(saved.memory).toBe(false);
  await press("Theme Studio");
  await press("Reset appearance");
  await press("Close");
  await press("Home");
  await expect(page.getByText("Today’s plan")).toBeVisible();
  await expect(page.getByTestId("scene-night").locator("img")).toHaveAttribute(
    "src",
    /alpine-lake-night/,
  );
});
test("keyboard access, desktop drift, Chinese guide and plan settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1220, height: 800 });
  await page.goto("/launch.html");
  const press = tap(page);
  await press("Skip");
  await press("Profile");
  await press("Theme Studio");
  const midnight = page.getByRole("button", { name: "Midnight", exact: true });
  await midnight.focus();
  await page.keyboard.press("Enter");
  await expect(midnight).toHaveAttribute("aria-pressed", "true");
  await press("Slow drift");
  await page.keyboard.press("Escape");
  await press("Home");
  await expect(page.getByTestId("wallpaper-drift")).toBeVisible();
  await press("Preferences");
  await press("简体中文");
  await press("关闭");
  await press("助手");
  await press("今天有哪些任务？");
  await expect(page.getByTestId("answer")).toContainText("团队会议");
  await press("规划今天");
  await press("作息设置");
  await page.getByLabel("晚餐", { exact: true }).fill("24:60");
  await expect(page.getByText(/请检查时间和时长/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "确认计划", exact: true }),
  ).toHaveCount(0);
});
