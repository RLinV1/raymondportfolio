import type { Interest } from "./models";

export type Lab = Exclude<Interest, "Badminton" | "Basketball" | "DDIA">;
export function isLab(value: Interest | null): value is Lab {
  return value !== null && value !== "Badminton" && value !== "Basketball" && value !== "DDIA";
}
export type Display =
  | { name: "Network"; pixels: number[]; hidden: number[]; scores: number[]; digit: number }
  | { name: "Database"; size: number; record: number; moving: boolean }
  | { name: "Languages"; source: string; language: string }
  | { name: "AI & Machine Learning"; mode: "idle" | "thinking" | "talking" };
export type ControlProps = { show: (display: Display) => void };

// Both the pointer surface and the 3D input grid use the camera's 42 × 28 units.
export const pad = { x: -13.5, side: 12 };

export const slots = [0, 8, 16, 20];
export const count = 24;
export const tokens = Array.from({ length: count }, (_, i) => ((7 * i + 3) % count) + 0.5);
export function owner(hash: number, size: number) {
  const index = slots.findIndex((s, i) => i < size && s >= hash);
  return index === -1 ? 0 : index;
}
export const movingTokens = tokens.filter((t) => owner(t, 3) !== owner(t, 4));
