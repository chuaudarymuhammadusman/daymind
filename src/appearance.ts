export type Appearance = {
  scene?: "auto" | "day" | "night";
  starStill?: boolean;
};
export function resolveScene(mode: Appearance["scene"], minute: number) {
  if (mode === "day" || mode === "night") return mode;
  return minute >= 360 && minute < 1080 ? "day" : "night";
}
export function greetingKey(minute: number) {
  return minute < 720 ? "morning" : minute < 1080 ? "afternoon" : "evening";
}
export function appearanceOf(value: Appearance & { landscape?: number }) {
  const style = value.landscape;
  return {
    scene:
      value.scene === "night" || value.scene === "day"
        ? value.scene
        : ("auto" as const),
    starStill: value.starStill === true,
    landscape: style === 0 || style === 1 || style === 2 ? style : 3,
  };
}
