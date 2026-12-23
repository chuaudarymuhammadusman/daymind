import { chromium } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", (e) => console.error(e));
  page.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 200));
  });
  await page.goto(process.argv[2] || "http://127.0.0.1:4179");
  await page.waitForTimeout(1100);
  for (const [width, height] of [
    [390, 844],
    [320, 700],
    [1280, 850],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    await page.screenshot({ path: ".local/home" + width + ".png" });
  }
} finally {
  await b.close();
}
