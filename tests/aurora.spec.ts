import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first();
const press = (page: Page) => (name: string) => button(page, name).click();

test("quick settings persist, including scene independent of device theme", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 24, 9, 15) });
  await page.goto("/");
  const tap = press(page);
  await expect(page.getByTestId("scene-day")).toBeVisible();
  await tap("Quick settings");
  await tap("Light");
  await tap("Night");
  await tap("Still");
  await tap("简体中文");
  await page.keyboard.press("Escape");
  await expect(button(page, "快捷设置")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("scene-night")).toBeVisible();
  await expect(page.getByTestId("dock").getByTestId("solid")).toBeVisible();
  await tap("快捷设置");
  await tap("English");
  await tap("Auto");
  await tap("Close");
  await expect(page.getByTestId("scene-day")).toBeVisible();
  await page.clock.fastForward(9 * 60 * 60 * 1000);
  await expect(page.getByTestId("scene-night")).toBeVisible();
  await expect(page.getByText("Good evening")).toBeVisible();
  await expect(page.getByText("DayMind").first()).toHaveCSS(
    "color",
    "rgb(23, 35, 57)",
  );
});

test("dock follows rapid switches, restores Home scroll and clears the last action", async ({
  page,
}) => {
  await page.goto("/");
  const dock = page.getByTestId("dock"),
    scroll = page.getByTestId("page-scroll");
  await expect(dock).toBeVisible();
  const top = () => scroll.evaluate((el) => el.scrollTop);
  await scroll.evaluate((el) => (el.scrollTop = 180));
  await expect.poll(top).toBe(180);
  const tap = press(page);
  for (const tab of ["Tasks", "Calendar", "Assistant", "Home"]) await tap(tab);
  await expect.poll(top).toBe(180);
  const alignment = async () => {
    const a = await page.getByTestId("selection").boundingBox();
    const b = await button(page, "Home").boundingBox();
    return Math.abs(a!.x + a!.width / 2 - b!.x - b!.width / 2);
  };
  await expect.poll(alignment).toBeLessThan(1);
  await scroll.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const rect = await button(page, "Add note").boundingBox();
  expect(rect!.y + rect!.height).toBeLessThan((await dock.boundingBox())!.y);
  await tap("Home");
  await expect.poll(top).toBe(0);
});

test("narrow touch targets, workspace filter, responsive sidebar and reduced transparency", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const session = await context.newCDPSession(page);
  await session.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  await page.goto("/");
  const dock = page.getByTestId("dock");
  await expect(dock.getByTestId("solid")).toBeVisible();
  await expect(dock.getByRole("button")).toHaveCount(5);
  for (const item of await dock.getByRole("button").all()) {
    const box = await item.boundingBox();
    expect(Math.min(box!.height, box!.width)).toBeGreaterThanOrEqual(44);
  }
  const tap = press(page);
  await tap("Study");
  await expect(page.getByText("1 task left")).toBeVisible();
  await tap("Clear");
  await expect(page.getByText("4 tasks left")).toBeVisible();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(dock).toHaveCount(0);
  await tap("Preferences");
  await tap("Light");
  await tap("Close");
  await tap("Calendar");
  await expect(button(page, "Month")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dock).toBeVisible();
  await expect(button(page, "Month")).toBeVisible();
});

test("same Starfish artwork, dock dimensions and task state across tabs", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 24, 9, 15) });
  await page.goto("/");
  const tap = press(page);
  const dock = page.getByTestId("dock");
  await expect(dock).toBeVisible();
  const logo = page.getByTestId("starfish");
  const asset = await logo.first().locator("img").getAttribute("src");
  expect(asset).toBeTruthy();
  const shape = await dock.boundingBox();
  expect(shape).toEqual({ x: 16, y: 760, width: 358, height: 76 });
  for (const tab of ["Home", "Tasks", "Assistant", "Calendar", "Profile"]) {
    await tap(tab);
    await expect(button(page, tab)).toHaveAttribute("aria-pressed", "true");
    await expect(logo).toHaveCount(
      ["Profile", "Assistant", "Home"].includes(tab) ? 3 : 2,
    );
    for (const mark of await logo.all())
      await expect(mark.locator("img")).toHaveAttribute("src", asset!);
    expect(await dock.boundingBox()).toEqual(shape);
  }
  await tap("Tasks");
  await tap("Priority");
  await tap("Complete Study neural networks");
  await tap("Done");
  await expect(button(page, "Reopen Study neural networks")).toBeVisible();
  await tap("Calendar");
  await expect(button(page, "Reopen Study neural networks")).toBeVisible();
  await tap("Reopen Study neural networks");
  await tap("Home");
  await expect(button(page, "Complete Study neural networks")).toBeVisible();
});
