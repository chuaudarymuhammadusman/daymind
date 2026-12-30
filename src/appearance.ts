import type { Studio } from "./palette";
export type Appearance = {
  starStill?: boolean;
  studio?: Studio;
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
export function greetingKey(minute: number) {
  return minute < 720 ? "morning" : minute < 1080 ? "afternoon" : "evening";
}
export function appearanceOf(value: Appearance & { landscape?: number }) {
  return {
    starStill: value.starStill === true,
    landscape: landscapeId(value.landscape),
  };
}
