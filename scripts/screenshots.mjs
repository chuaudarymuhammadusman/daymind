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
  await tap("Calendar");
  await shot("calendar");
  await tap("Assistant");
  await shot("assistant");
  await tap("Menu");
  await tap("Focus");
  await tap("Start");
  await page.waitForTimeout(1500);
  await shot("focus");
  await tap("Reset");
  for (const [name, theme, land] of [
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
