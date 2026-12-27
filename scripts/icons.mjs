import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

// Render all platform sizes from the same transparent artwork used by the app.
const star = readFileSync("assets/glass-star.png").toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.setContent(`<style>
body{margin:0;display:grid;place-items:center;height:100vh;background:radial-gradient(ellipse at 47% 40%,#6250d5 0%,#303963 50%,#0d1423 91%)}
img{width:92vw;display:block;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
</style><img src="data:image/png;base64,${star}" alt="">`);
  await page.evaluate(() => document.images[0].decode());
  for (const [width, path] of [
    [1024, "assets/daymind.png"],
    [64, "public/starfish-64.png"],
    [180, "public/apple-touch-icon.png"],
    [192, "public/starfish-192.png"],
    [512, "public/starfish-512.png"],
  ]) {
    if (width === 1024 && process.argv.includes("--web")) continue;
    await page.setViewportSize({ width, height: width });
    // Use more of the canvas for the small browser tab.
    await page.locator("img").evaluate((img, small) => {
      img.style.width = small ? "108vw" : "92vw";
    }, width === 64);
    await page.screenshot({ path });
  }
} finally {
  await browser.close();
}
