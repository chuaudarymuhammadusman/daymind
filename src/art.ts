// Decorative sky for the README banner.
const spark = (x: number, y: number, s: number, color: string) =>
  `<path fill="${color}" transform="translate(${x} ${y}) scale(${s})" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"/>`;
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
