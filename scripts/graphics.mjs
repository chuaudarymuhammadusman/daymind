import { readFileSync, writeFileSync } from "node:fs";
import { plan, task, clock } from "../src/domain.ts";
const svg = (height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${height}" width="1200" height="${height}" font-family="Inter,Arial,sans-serif" fill="#faf9ff">${body}</svg>`;
const artwork = (name) =>
  readFileSync("assets/" + name + ".png").toString("base64");
// Same night half of the alpine scene as the Home card.
const title = `<defs>
<clipPath id="round"><rect width="1200" height="402" rx="32"/></clipPath>
<linearGradient id="shade">
  <stop stop-color="#08142b" offset=".115"/>
  <stop offset=".28" stop-color="#081734" stop-opacity=".88"/>
  <stop offset=".54" stop-color="#091633" stop-opacity=".24"/>
  <stop offset=".8" stop-color="#061332" stop-opacity="0"/>
</linearGradient>
</defs>
<g clip-path="url(#round)">
<rect width="1200" height="402" fill="#08142b"/>
<image x="136" y="-551" width="1064" height="1064" preserveAspectRatio="none" href="data:image/png;base64,${artwork("alpine")}"/>
<rect width="1200" height="402" fill="url(#shade)"/>
<image x="846" y="63" width="288" height="288" href="data:image/png;base64,${artwork("glass-star")}"/>
<g transform="translate(64 77)">
<circle cy="-6" cx="6" r="6" fill="#95f5d7"/>
<text x="24" font-weight="bold" font-size="17" letter-spacing="4" fill="#c7e4ff">PERSONAL PLANNER</text>
<text x="-6" y="117" font-weight="bold" font-size="110" letter-spacing="-5">DayMind</text>
<text y="172" font-size="32">Make room for what matters.</text>
<text y="246" font-size="21" fill="#d8e9ff" font-weight="bold">Android　 ·　 iOS　 ·　 Web</text>
</g></g>`;
writeFileSync("docs/daymind.svg", svg(402, title));
const date = "2026-12-01";
const demo = [
  { ...task("Report", date), high: true, minutes: 60, start: 540 },
  { ...task("Design", date), minutes: 60, start: 600 },
  { ...task("Meeting", date), fixed: true, minutes: 60, start: 660 },
];
const result = plan(demo, date, 630, -1, true, false);
const x = (m) => 180 + 2.6 * (m - 540);
const chart = (a, y, label) =>
  `<text x="34" y="${y + 42}" font-weight="bold" font-size="24">${label}</text>` +
  a
    .map(
      (t) =>
        `<rect x="${x(t.start)}" y="${y}" width="${t.minutes * 2.6 - 4}" height="64" rx="12" fill="${t.fixed ? "#ffc49d" : t.high ? "#baabff" : "#85e1c9"}"/><text x="${x(t.start) + 76}" y="${y + 40}" text-anchor="middle" fill="#171629" font-weight="bold" font-size="22">${t.title}</text>`,
    )
    .join("");
writeFileSync(
  "docs/rescue.svg",
  svg(
    318,
    `
<rect width="1200" height="318" rx="28" fill="#171624"/>
${Array.from({ length: 7 }, (_, i) => `<text x="${x(540 + i * 60)}" y="53" fill="#cac9dc" font-size="20" text-anchor="middle">${clock(540 + i * 60)}</text><path stroke="#343343" d="M${x(540 + i * 60)} 66v197"/>`).join("")}
${chart(demo, 78, "Original")}
${chart([...result.changes, demo[2]], 179, "Revised")}
<path stroke="#fdfbff" stroke-width="2" stroke-dasharray="6 5" d="M${x(630)} 148v117"/>
<text x="${x(630)}" y="289" text-anchor="middle" font-size="20">10:30 restart</text>`,
  ),
);
