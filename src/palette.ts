// Minimum background opacity behind the hero copy, including its right edge.
export const heroOverlay = "D6";
const midnight = {
  bg: "#0D1423",
  card: "#172135",
  recessed: "#111B2C",
  elevated: "#202D46",
  line: "#34435F",
  text: "#F2F6FF",
  sub: "#B1BED8",
  muted: "#B1BED8",
  accent: "#B6A7FF",
  on: "#1A1432",
  selected: "#322949",
  selectedText: "#D7D0FF",
  mint: "#8DE5C8",
  info: "#9FD8FF",
  amber: "#FFC887",
  warn: "#FFB2BD",
  focus: "#B6A7FF",
  glass: "rgba(23,33,53,0.86)",
  edge: "rgba(224,234,255,0.18)",
  areas: ["#D7D0FF", "#9FD8FF", "#FFC0AC", "#8DE5C8"],
  tiles: ["#322949", "#17334A", "#472B30", "#17423C"],
  raised: "#1D2941",
  sheen: "#405170",
  shadow: "#03081755",
  floatShadow: "#02071699",
  veil: "#03071699",
  heroText: "#F2F6FF",
  heroSub: "#DFE6FF",
  track: "#59618B",
  bar: "#8DE5C8",
  button: "#353ABB",
  buttonText: "#FFFFFF",
  navText: "#C5D1E8",
};
const pearl = {
  bg: "#F3F6FB",
  card: "#FFFFFF",
  recessed: "#F1F5FC",
  elevated: "#FFFFFF",
  line: "#D5DEED",
  text: "#172339",
  sub: "#526078",
  muted: "#526078",
  accent: "#6250D5",
  on: "#FFFFFF",
  selected: "#E8E5FF",
  selectedText: "#4936AC",
  mint: "#117A64",
  info: "#32618B",
  amber: "#9A5A16",
  warn: "#AC3E53",
  focus: "#6250D5",
  glass: "rgba(255,255,255,0.80)",
  edge: "rgba(255,255,255,0.95)",
  areas: ["#4936AC", "#32618B", "#A84232", "#117A64"],
  tiles: ["#EFEAFF", "#E4F2FF", "#FFF0E8", "#E3F7F0"],
  raised: "#F9FBFF",
  sheen: "#FFFFFF",
  shadow: "#22346312",
  floatShadow: "#152D602B",
  veil: "#121E3955",
  heroText: "#172339",
  heroSub: "#374566",
  track: "#C1C6E4",
  bar: "#6250D5",
  button: "#353ABB",
  buttonText: "#FFFFFF",
  navText: "#3F4B62",
};
export type ColorKey = "button" | "bg" | "card" | "accent" | "text";
export type Widget = "plan" | "calendar" | "focus" | "progress" | "insights";
export type Studio = {
  preset?: "aurora" | "minimal" | "midnight";
  custom?: Partial<Record<ColorKey, string>>;
  font?: "Manrope" | "System" | "Serif";
  scale?: number;
  bold?: boolean;
  italic?: boolean;
  radius?: number;
  spacing?: number;
  opaque?: boolean;
  icons?: "glass" | "outline" | "solid";
  hidden?: Widget[];
  drift?: boolean;
};
export const hex = (value?: string): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const bytes = (s: string) =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
function mix(a: string, b: string, f: number) {
  const goal = bytes(b);
  return (
    "#" +
    bytes(a)
      .map((c, i) =>
        Math.round(c + (goal[i] - c) * f)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function luminance(s: string) {
  const [r, g, b] = bytes(s).map((n) =>
    n / 255 <= 0.04045 ? n / 3294.6 : ((n / 255 + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// Keep surfaces in the current mode, then retain as much of each chosen hue as contrast permits.
function adapt(value: string, goal: string, ok: (s: string) => boolean) {
  if (ok(value)) return value;
  for (let i = 1; i <= 20; i++) {
    const adjusted = mix(value, goal, i / 20);
    if (ok(adjusted)) return adjusted;
  }
  return goal;
}
const foreground = (background: string) =>
  contrast(background, "#ffffff") >= 4.5 ? "#FFFFFF" : "#000000";
export function colors(dark: boolean, studio?: Studio): Palette {
  const base = dark ? midnight : pearl;
  if (!studio?.custom && !studio?.preset) return base;
  const minimal = studio.preset === "minimal",
    deep = studio.preset === "midnight";
  const chosen = (k: ColorKey, fallback: string) => {
    const v = studio.custom?.[k];
    return hex(v) ? v : fallback;
  };
  const white = "#ffffff",
    black = "#000000",
    paper = dark ? black : white,
    ink = dark ? white : black;
  const surface = (v: string) =>
    adapt(v, paper, (s) =>
      dark ? luminance(s) <= 0.055 : luminance(s) >= 0.75,
    );
  const bg = surface(
    chosen(
      "bg",
      deep
        ? dark
          ? "#05091A"
          : "#E7ECFC"
        : minimal
          ? dark
            ? "#141414"
            : "#FAFAFA"
          : base.bg,
    ),
  );
  const card = surface(
    chosen(
      "card",
      deep
        ? dark
          ? "#111735"
          : "#F6F7FF"
        : minimal
          ? dark
            ? "#202020"
            : white
          : base.card,
    ),
  );
  const raised = mix(card, bg, 0.2),
    recessed = mix(card, bg, 0.62);
  const accentSeed = chosen(
    "accent",
    deep ? "#809AFF" : minimal ? (dark ? "#D9D9D9" : "#343434") : base.accent,
  );
  const selected = mix(card, accentSeed, 0.1);
  const tiles = base.areas.map((c) => mix(card, c, 0.09));
  const surfaces = [bg, card, raised, recessed, selected, ...tiles];
  const readable = (v: string) =>
    adapt(v, ink, (c) => surfaces.every((s) => contrast(s, c) >= 4.6));
  const accent = readable(accentSeed),
    button = chosen(
      "button",
      deep ? "#3945AD" : minimal ? (dark ? "#E8E8E8" : "#242424") : base.button,
    );
  const hero = (v: string) =>
    adapt(
      v,
      ink,
      (c) =>
        contrast(c, mix(bg, ink, 1 - parseInt(heroOverlay, 16) / 255)) >= 4.6,
    );
  const text = readable(chosen("text", base.text)),
    sub = readable(base.sub);
  return {
    ...base,
    bg,
    card,
    raised,
    recessed,
    elevated: card,
    selected,
    accent,
    button,
    buttonText: foreground(button),
    on: foreground(accent),
    text,
    sub,
    muted: sub,
    navText: sub,
    focus: accent,
    bar: accent,
    selectedText: accent,
    heroText: hero(text),
    heroSub: hero(base.heroSub),
    mint: readable(base.mint),
    warn: readable(base.warn),
    info: readable(base.info),
    amber: readable(base.amber),
    areas: base.areas.map(readable),
    tiles,
    sheen: raised,
    glass: card + "ED",
    line: mix(card, ink, 0.2),
    ...(minimal ? { shadow: "#00000000", floatShadow: "#00000012" } : {}),
  };
}

export type Palette = typeof pearl;
export const lifts = (p: Palette) => ({
  tile: `0 3px 5px ${p.shadow},0 1px 1px ${p.shadow}`,
  card: `0 5px 16px ${p.shadow},0 1px 2px ${p.shadow}`,
  floating: `0 10px 26px ${p.floatShadow},0 2px 6px ${p.shadow}`,
});
export const materials = (dark: boolean) =>
  dark
    ? {
        action: ["#6972D2", "#3946BA", "#3240B0", "#616AD4"] as const,
        depth: "0 2px 6px #03051940",
        surface: ["#DBE5FF24", "#C4D8FF0C", "#859FFF05", "#BED5FF12"] as const,
        water: ["#99A5FA3D", "#8287EC29", "#8C86EB2C", "#ADBBFB30"] as const,
        outline: "#C7D3FA40",
        bright: "#D7D5FF57",
        reflection: "#C9C9FF21",
        shadow: "0 5px 15px #02071652, 0 1px 3px #03081730",
      }
    : {
        action: ["#756FF0", "#4649D3", "#3541CC", "#646CDF"] as const,
        depth: "0 2px 6px #5B43AF21",
        surface: ["#FFFFFF8F", "#FFFFFF35", "#DCEAFF10", "#BFCEFF24"] as const,
        water: ["#F0F3FFAA", "#C6CDFF70", "#B0BEFF58", "#C5D9FF70"] as const,
        outline: "#FFFFFFDA",
        bright: "#FFFFFF",
        reflection: "#C2C7FF42",
        shadow: "0 5px 15px #354A8426,0 1px 3px #40569415",
      };
