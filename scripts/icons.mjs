import { chromium } from "@playwright/test";
import { iconSvg } from "../src/art.ts";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(
  "<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>" +
    iconSvg,
);
for (const width of [1024, 192, 512]) {
  await page.setViewportSize({ width, height: width });
  await page.screenshot({
    path:
      width === 1024 ? "assets/daymind.png" : "public/icon-" + width + ".png",
  });
}
await browser.close();
