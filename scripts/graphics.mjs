import { readFileSync, writeFileSync } from "node:fs";
import { plan, task, clock } from "../src/domain.ts";
import { panorama } from "../src/art.ts";
const svg = (height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${height}" width="1200" height="${height}" font-family="Inter,Arial,sans-serif" fill="#faf9ff">${body}</svg>`;
const title = `<defs><clipPath id="round"><rect width="1200" height="402" rx="32"/></clipPath></defs>
<g clip-path="url(#round)">
${panorama().replace("<svg ", '<svg width="1200" height="402" ')}
<image x="763" y="12" width="370" height="370" href="data:image/png;base64,${readFileSync("assets/glass-star.png").toString("base64")}"/>
<g transform="translate(76 78)">
<circle cy="-6" cx="6" r="6" fill="#95f5d7"/>
<text x="24" font-weight="bold" font-size="17" letter-spacing="4" fill="#c6baf7">PERSONAL PLANNER</text>
<text x="-6" y="117" font-weight="bold" font-size="112" letter-spacing="-6">DayMind</text>
<text y="176" font-size="34">Make room for what matters.</text>
<text y="246" font-size="21" fill="#e0dbff" font-weight="bold">Android　 ·　 iOS　 ·　 Web</text>
</g></g>`;
writeFileSync("docs/daymind.svg", svg(402, title));
const date = "2026-12-01";
const demo = [
  { ...task("Report", date), high: true, minutes: 60, start: 540 },
  { ...task("Design", date), minutes: 60, start: 600 },
  { ...task("Class", date), fixed: true, minutes: 60, start: 660 },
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
