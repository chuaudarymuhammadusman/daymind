export type Appearance = {
  scene?: "auto" | "day" | "night";
  starStill?: boolean;
};
// IDs are persisted in daymind.v1. Keep the four original choices in place.
export const illustrated = [0, 1, 2, 3] as const;
export const natural = [4, 5, 6] as const;
export type LandscapeId =
  (typeof illustrated)[number] | (typeof natural)[number];
export function landscapeId(id?: number): LandscapeId {
  return (
    [...illustrated, ...natural].find((value) => id === value) ?? natural[0]
  );
}
export function resolveScene(mode: Appearance["scene"], minute: number) {
  if (mode === "day" || mode === "night") return mode;
  return minute >= 360 && minute < 1080 ? "day" : "night";
}
export function greetingKey(minute: number) {
  return minute < 720 ? "morning" : minute < 1080 ? "afternoon" : "evening";
}
export function appearanceOf(value: Appearance & { landscape?: number }) {
  return {
    scene:
      value.scene === "night" || value.scene === "day"
        ? value.scene
        : ("auto" as const),
    starStill: value.starStill === true,
    landscape: landscapeId(value.landscape),
  };
}
