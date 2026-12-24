// Artwork shares the same light direction across the valley, water and icon faces.
const stars = Array.from(
  { length: 63 },
  (_, i) =>
    `<circle cx="${(17 + i * i * 23 + i * 31) % 430}" cy="${(i * i * 9 + i * 13) % 104}" r="${0.45 + (i % 5) * 0.19}" fill="#fff" opacity="${0.28 + (i % 5) * 0.13}"/>`,
).join("");
const trees = (x: number, n: number, color: string, flip = 1) =>
  Array.from({ length: n }, (_, i) => {
    const s = 9 + ((i * 29) % 31) + (n - i) * 1.5;
    return `<path transform="translate(${x + flip * i * 6} ${171 + i * 1.1}) scale(${s / 37})" fill="${color}" d="M0-37l-5 14 2-1-4 10 3-1-6 11 9-2v7h2v-7l9 2-6-11 3 1-4-10 2 1Z"/>`;
  }).join("");
const palettes = [
  [
    [
      "#B4C5FF",
      "#FFDBC9",
      "#D6CEFA",
      "#B0B7EE",
      "#8597DA",
      "#5666AC",
      "#EDF0FF",
      "#FFFCDA",
    ],
    [
      "#141C49",
      "#8960B7",
      "#4A528F",
      "#373B7A",
      "#272D62",
      "#171D40",
      "#20234F",
      "#88FFE4",
    ],
  ],
  [
    [
      "#9FDEF0",
      "#FFEBBC",
      "#ADE0E0",
      "#77BBCB",
      "#4C95AB",
      "#295F7F",
      "#E1F5FE",
      "#FFFFD1",
    ],
    [
      "#10334A",
      "#448E9F",
      "#316784",
      "#235372",
      "#173850",
      "#0E253F",
      "#102C44",
      "#80FFCA",
    ],
  ],
  [
    [
      "#FAC5EB",
      "#FFCE96",
      "#ECA0AD",
      "#CA86B3",
      "#9B6EA0",
      "#714278",
      "#FFEEF4",
      "#FFF6BB",
    ],
    [
      "#311E50",
      "#E48E86",
      "#97567F",
      "#653F72",
      "#432951",
      "#2B1B41",
      "#342140",
      "#FFBE9A",
    ],
  ],
];
export function vista(dark: boolean, i: number) {
  const [sky, horizon, far, mid, near, tree, shade, beam] = palettes[i][+dark];
  const id = "v" + i + Number(dark);
  const grad = (key: string, stops: string[], vertical = true) =>
    `<linearGradient id="${id + key}" x2="${vertical ? "0" : "100%"}" y2="${vertical ? "100%" : "0"}">${stops.map((s, j) => `<stop offset="${j / (stops.length - 1)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
  const paint = (k: string) => "url(#" + id + k + ")";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 190" preserveAspectRatio="none">
<defs>${grad("sky", [sky, sky, horizon])}${grad("lake", [horizon, mid, near])}
<linearGradient id="${id}shade"><stop stop-color="${shade}"/><stop offset=".32" stop-color="${shade}" stop-opacity=".97"/><stop offset=".64" stop-color="${shade}" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}ray" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${beam}" stop-opacity=".04"/><stop offset=".78" stop-color="${beam}" stop-opacity=".56"/><stop offset="1" stop-color="${beam}" stop-opacity="0"/></linearGradient></defs>
<rect width="430" height="144" fill="${paint("sky")}"/>
${dark ? stars : ""}
<path fill="${paint("ray")}" d="M93 0H430V14C345 10 317 90 247 64S152 88 93 103Z"/>
<path fill="${paint("ray")}" opacity=".7" d="M154 0H430V33C338 12 320 104 244 77S171 80 154 110Z"/>
<circle cx="248" cy="49" r="37" fill="${beam}" opacity=".11"/>
<circle cx="248" cy="49" r="27" fill="${beam}" opacity=".16"/>
${dark ? '<path fill="#FFF6DC" d="M254 33a17 17 0 1 0 10 21a15 15 0 0 1-10-21"/>' : '<circle cx="248" cy="49" r="19" fill="#FFFCDF"/>'}
<path d="M135 85 Q164 72 206 77 T270 66 M370 61 Q397 49 426 55" fill="none" stroke="#FFFFFF" opacity=".37" stroke-width="1.4"/>
<path d="M0 69L75 67L118 82L159 66L217 119L245 93L274 110L311 86L351 104L407 64L430 78V145H0" fill="${far}"/>
<path d="M217 119l28-26 29 17-29-9-9 9 4-9z M350 104l57-40-25 30 5-12z" fill="#FFF" opacity=".45"/>
<path d="M0 95Q64 67 147 85T270 137Q331 125 388 94L430 71V147H0" fill="${mid}"/>
<path d="M0 98L96 83L183 116L212 120L270 141H0M311 141L351 124L376 121L430 93V141Z" fill="${near}"/>
<rect y="141" width="430" height="49" fill="${paint("lake")}"/>
${Array.from({ length: 20 }, (_, j) => `<rect x="${235 + ((j * 17) % 69)}" y="${142 + j * 2.5}" width="${13 + ((j * 29) % 54)}" height="1.2" rx=".5" fill="#FFF6DE" opacity="${0.72 - j * 0.028}"/>`).join("")}
<path d="M0 120Q110 122 152 142T238 161L276 169L234 173L291 190H0M430 137Q387 146 380 155L320 170L364 172L309 190H430" fill="${tree}"/>
${trees(430, 15, tree, -1)}${trees(131, 13, tree)}
<rect width="430" height="190" fill="${paint("shade")}"/>
</svg>`;
}
export const landscapes = [0, 1, 2].map((i) => [
  vista(false, i),
  vista(true, i),
]);
const figures = [
  `<path d="M24 20V14Q24 11 27 11H37Q40 11 40 14V20" stroke="#8768E6" stroke-width="5" fill="none"/>
<rect x="7" y="18" width="50" height="36" rx="9" fill="#5433A3"/><rect x="7" y="16" width="50" height="35" rx="8" fill="url(#a0)"/>
<path d="M7 24Q7 16 15 16H49Q57 16 57 24V29Q31 43 7 29Z" fill="url(#b0)"/><rect x="28" y="30" width="9" height="11" rx="3" fill="#F5EEFF"/>`,
  `<path d="M14 28v15Q31 58 50 43V28Z" fill="url(#a1)"/>
<path d="M2 28V24L32 14L62 24V28L32 43Z" fill="#275FC1"/>
<path d="M2 24L32 10L62 24L32 39Z" fill="url(#b1)"/>
<path d="M32 24L54 33V43" fill="none" stroke="#FFE29C" stroke-linecap="round" stroke-width="3"/><circle cx="54" cy="45" r="3.5" fill="#FFBD46"/>`,
  `<circle cx="30" cy="35" r="23" fill="#CD8625"/><circle cx="29" cy="32" r="23" fill="url(#b2)"/>
<circle cx="29" cy="32" r="15" fill="url(#a2)" stroke="#FFF7EB" stroke-width="5"/><circle cx="29" cy="32" r="6" fill="#FFF5EE"/>
<path d="M29 32L51 10" stroke="#215887" stroke-width="3.5" stroke-linecap="round"/><path d="M43 18L44 10L54 2L54 11L62 12L53 21Z" fill="#5EB5FC"/>`,
  `<circle cx="32" cy="33" r="14" fill="url(#a3)"/><circle cx="32" cy="30" r="14" fill="url(#b3)"/><path d="M32 4V10M32 52V58M5 31H11M53 31H59M13 12L17 16M47 46L51 50M13 50L17 46M47 16L51 12" stroke="#1FB89E" stroke-width="5" stroke-linecap="round"/>`,
];
export const objects = figures.map((f, i) => {
  const [a, b, c] = [
    ["#CFBEFF", "#9366F9", "#653AD2"],
    ["#AEF4FF", "#52ACFA", "#236ACA"],
    ["#FFDCAD", "#FFB642", "#CA8020"],
    ["#A8FBE4", "#3ACFA5", "#11947C"],
  ][i];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a${i}" x2="0.3" y2="1"><stop stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><linearGradient id="b${i}" x2="0.5" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><ellipse cx="32" cy="57" rx="20" ry="3" fill="${c}" opacity=".18"/><g transform="rotate(-8 32 32)">${f}</g></svg>`;
});
