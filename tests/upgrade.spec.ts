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
