import { chromium } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  const tap = (name) =>
    page
      .getByRole("button", { name, exact: true })
      .first()
      .click({ timeout: 4000 });
  const shot = async (name) => {
    await page.waitForTimeout(350);
    await page.screenshot({ path: "docs/" + name + ".png" });
  };
  await page.clock.install({ time: new Date("2026-12-24T09:15:00") });
  await page.goto(process.argv[2] || "http://127.0.0.1:4179");
  await page.getByText("DayMind").first().waitFor();
  await tap("Quick settings");
  await tap("Night");
  await tap("Close");
  await shot("home");
  await tap("Tasks");
  await shot("tasks");
  await tap("Calendar");
  await shot("calendar");
  await tap("Assistant");
  await page.waitForTimeout(1030);
  await shot("assistant");
  await tap("Profile");
  await shot("profile");
  await tap("Menu");
  await tap("Focus");
  await tap("Start");
  await page.waitForTimeout(1500);
  await shot("focus");
  await tap("Reset");
  await tap("Home");
  await tap("Quick settings");
  await tap("Day");
  await tap("Light");
  await tap("Close");
  await shot("day");
  await page.setViewportSize({ width: 1280, height: 920 });
  await shot("desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, theme, land] of [
    ["forest-valley", "Dark", "Forest Valley"],
    ["snowy-peaks", "Light", "Snowy Peaks"],
    ["lagoon", "Light", "Lagoon"],
    ["sunset", "Dark", "Sunset"],
  ]) {
    await tap("Profile");
    await tap("Settings");
    await tap(theme);
    await tap(theme === "Dark" ? "Night" : "Day");
    await tap(land);
    await tap("Home");
    await shot(name);
  }
} finally {
  await b.close();
}
