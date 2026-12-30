import { test, expect, type Page } from "@playwright/test";
import { fresh, task, type Data } from "../src/domain";
const tap = (page: Page) => (name: string) =>
  page.getByRole("button", { name, exact: true }).first().click();
const say = (page: Page) => async (s: string) => {
  const field = page.getByLabel("Ask DayMind", { exact: true });
  await field.fill(s);
  await field.press("Enter");
  await expect(field).toHaveValue("");
};
const read = (page: Page): Promise<Data> =>
  page.evaluate(() => JSON.parse(localStorage.getItem("daymind.v1")!));
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
test("returning mobile planner preserves context, fixed events and notes across approval and undo", async ({
  page,
}) => {
  const d = fresh(false);
  d.profileName = "Ari";
  d.tasks.push({
    ...task("Dentist", "2027-02-03", 3),
    fixed: true,
    start: 810,
    minutes: 45,
  });
  d.notes.push({ id: "memo", area: 0, title: "Remember key" });
  await page.clock.install({ time: new Date(2027, 1, 2, 10, 10) });
  await page.addInitScript((data) => {
    if (!localStorage.getItem("daymind.v1"))
      localStorage.setItem("daymind.v1", JSON.stringify(data));
  }, d);
  const press = tap(page),
    send = say(page);
  await page.goto("/launch.html");
  await press("Assistant");
  await expect(page.getByText("Hey, Ari!")).toBeVisible();
  await send("Plan a schedule for me to study artificial neural networks");
  await expect(page.getByTestId("answer")).toContainText("Which day");
  await send("tomorrow from 11am to 5pm");
  await expect(page.getByTestId("answer")).toContainText("working time");
  await page.reload();
  await press("Assistant");
  await expect(page.getByTestId("answer")).toContainText("working time");
  await send("two hours by 4pm");
  await expect(page.getByTestId("answer")).toContainText("commitments");
  await send("10 min breaks");
  await press("Preview schedule");
  await expect(page.getByText(/Dentist · Reserved/)).toBeVisible();
  await expect(page.getByText(/14:25–15:05/)).toBeVisible();
  await press("Edit plan");
  await page.getByLabel("Change time or duration").fill("90 min");
  await press("Update preview");
  await press("Remind at start");
  expect((await read(page)).tasks).toEqual(d.tasks);
  expect((await read(page)).notes).toEqual(d.notes);
  await press("Approve and save");
  await expect.poll(async () => (await read(page)).tasks.length).toBe(3);
  const saved = await read(page);
  expect(saved.tasks[0]).toEqual(d.tasks[0]);
  expect(saved.tasks.slice(1).map((t) => t.start)).toEqual([660, 865]);
  expect(saved.notes.length).toBe(3);
  await page.reload();
  await press("Calendar");
  await press("Undo last plan");
  await expect.poll(async () => (await read(page)).tasks).toEqual(d.tasks);
  expect((await read(page)).notes).toEqual(d.notes);
  await press("Chat history");
  await expect(
    page.getByText(
      "Plan a schedule for me to study artificial neural networks",
      { exact: true },
    ),
  ).toBeVisible();
  await press("Clear chat");
  await press("Confirm clear");
  await expect.poll(async () => (await read(page)).chat).toBeUndefined();
});
test("fresh guest chat, mobile Theme Studio typography, colors, icons, wallpaper and persistence", async ({
  page,
}) => {
  const press = tap(page);
  await page.goto("/launch.html");
  await page.getByLabel("Your name (optional)").fill("Kai");
  await press("Save name");
  await press("Assistant");
  await expect(page.getByText("Hey, Kai!")).toBeVisible();
  await say(page)(
    "Paln a shedule for me to stduy AI tomorow 9am–5pm for 90 min, no deadline, 10 min breaks",
  );
  await press("Preview schedule");
  await expect(page.getByText(/Practice vocabulary · Reserved/)).toBeVisible();
  await press("Close");
  await press("Profile");
  await press("Theme Studio");
  for (const name of [
    "Light",
    "Serif",
    "108%",
    "Italic",
    "Bold",
    "Solid",
    "Forest Valley",
    "Progress",
    "Mint",
    "Card",
  ])
    await press(name);
  await page.getByLabel("Card HEX").fill("#FAEEDD");
  await press("Close");
  await page.reload();
  const title = page.getByText("Workspaces", { exact: true });
  await expect(title).toHaveCSS("font-style", "italic");
  await expect(title).toHaveCSS("font-size", "21px");
  await expect(title).toHaveCSS("font-family", /serif/);
  await expect(page.getByTestId("scene-day").locator("img")).toHaveAttribute(
    "src",
    /forest-valley-day/,
  );
  await expect(page.getByText(/of 6 completed/)).toHaveCount(0);
  await expect(page.getByTestId("art-0").locator("svg")).not.toHaveAttribute(
    "fill",
    "none",
  );
  await press("Assistant");
  await expect(
    page.getByRole("button", { name: "Preview schedule" }),
  ).toBeVisible();
  await expect(page.getByLabel("Ask DayMind", { exact: true })).toHaveCSS(
    "font-style",
    "italic",
  );
  await expect(
    page.getByText("Ask DayMind", { exact: true }).locator("xpath=../../.."),
  ).toHaveCSS("background-color", "rgb(250, 238, 221)");
});
