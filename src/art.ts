// Shared vector artwork for the planner, launcher and focus timer.
const spark = (x: number, y: number, s: number, color: string) =>
  `<path fill="${color}" transform="translate(${x} ${y}) scale(${s})" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"/>`;
export const spirit = `<defs>
<radialGradient id="pearl" cx="36%" cy="22%" r="80%"><stop stop-color="#FFFFFF"/><stop offset=".47" stop-color="#F6F5FF"/><stop offset=".78" stop-color="#CCC6FF"/><stop offset="1" stop-color="#9581F7"/></radialGradient>
<linearGradient id="ink" x2="0%" y2="100%"><stop stop-color="#211741"/><stop offset="1" stop-color="#483578"/></linearGradient>
<linearGradient id="leaf" x2="0%" y2="100%"><stop stop-color="#DFFFF1"/><stop offset="1" stop-color="#57DEC6"/></linearGradient>
</defs>
<g transform="rotate(9 80 80)">
<ellipse cx="80" cy="129" rx="34" ry="6" fill="#170E48" opacity=".25"/>
<path fill="url(#pearl)" d="M40 75C17 63 9 84 34 98L43 89ZM118 78C145 50 157 72 124 95L115 88Z"/>
<path fill="url(#leaf)" d="M78 39Q51 36 54 15Q78 13 78 39M79 39Q75 6 107 6Q106 30 79 39"/>
<path fill="url(#pearl)" d="M33 83C30 51 49 32 79 32C113 32 132 56 126 91Q123 118 104 120Q99 120 94 113Q77 120 61 113Q51 126 41 111Q35 102 33 83"/>
<rect x="44" y="53" width="71" height="47" rx="23.5" fill="#A9A2E6"/>
<rect x="44" y="55" width="71" height="45" rx="22.5" fill="url(#ink)"/>
<g fill="#E9FFF9"><rect x="60" y="68" width="7" height="14" rx="3.5"/><rect x="92" y="68" width="7" height="14" rx="3.5"/></g>
<path d="M75 81 Q79 87 84 81" stroke="#E9FFF9" fill="none" stroke-width="2.5" stroke-linecap="round"/>
<g fill="#FCABC9"><ellipse cx="58" cy="85" rx="5" ry="2"/><ellipse cx="101" cy="85" rx="5" ry="2"/></g>
</g>${spark(24, 47, 0.8, "#FFDC91")}${spark(136, 34, 1, "#FFFFFF")}${spark(129, 111, 0.65, "#A0FFEB")}`;
export const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 160 160"><rect width="160" height="160" fill="#443580"/><g transform="translate(0 7)">${spirit}</g></svg>`;
export const buddy = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140">${spirit}</svg>`;
const skies = [
  ["#282245", "#6553B6", "#B998EF", "#FFBBAB", "#47398E", "#302664"],
  ["#132E37", "#227382", "#83D9B8", "#F7DC99", "#2D7173", "#174653"],
  ["#35213C", "#935087", "#E79092", "#FFD299", "#944D6F", "#623458"],
];
export function panorama(i = 0) {
  const [a, b, c, d, e, f] = skies[i];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 186" preserveAspectRatio="none">
<defs><linearGradient id="sky" x1="24%" y1="0%" x2="74%" y2="100%"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset=".81" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
<linearGradient id="shade"><stop stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient></defs>
<rect width="420" height="186" fill="url(#sky)"/>
${Array.from({ length: 52 }, (_, j) => `<circle cx="${(41 + j * 137) % 419}" cy="${(j * 47 + 5) % 145}" r="${0.4 + (j % 5) * 0.2}" fill="#ffffff" opacity="${0.3 + (j % 6) * 0.09}"/>`).join("")}
<path fill="${e}" opacity=".45" d="M80 166L181 118L225 146L255 127L305 161L379 124L420 143V186H80Z"/>
<path fill="${e}" d="M0 142Q92 113 180 144T311 165Q385 132 420 123V186H0Z"/>
<path fill="${f}" d="M0 142Q111 125 206 162T420 141V186H0Z"/>
<rect width="280" height="186" fill="url(#shade)"/>
${spark(219, 52, 0.63, "#FFE5B5")}${spark(394, 116, 0.75, "white")}${spark(253, 110, 0.4, "white")}
<path d="M228 31l45 -21" stroke="white" opacity=".45" stroke-linecap="round"/><circle cx="228" cy="31" r="1.6" fill="#FFF"/>
</svg>`;
}
