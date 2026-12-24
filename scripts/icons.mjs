import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

// Render all platform sizes from the same transparent artwork used by the app.
const star = readFileSync("assets/glass-star.png").toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.setContent(`<style>
body{margin:0;display:grid;place-items:center;height:100vh;background:radial-gradient(ellipse at 47% 40%,#6250d5 0%,#303963 50%,#0d1423 91%)}
img{width:92vw;display:block}
</style><img src="data:image/png;base64,${star}" alt="">`);
  await page.evaluate(() => document.images[0].decode());
  for (const width of [1024, 192, 512]) {
    await page.setViewportSize({ width, height: width });
    await page.screenshot({
      path:
        width === 1024 ? "assets/daymind.png" : "public/icon-" + width + ".png",
    });
  }
} finally {
  await browser.close();
}
