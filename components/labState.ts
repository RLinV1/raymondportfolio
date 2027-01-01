import { weights, bias } from "./digits.json";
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

// The touch overlay and the Three.js scene share the same 42-unit-wide projection.
export const pad = { x: -13.5, y: 0, side: 12, height: 28 };
export const phonePad = { x: 0, y: 9, side: 30, height: 54 };
export const phoneQuery = "(max-width: 800px)";

export const slots = [0, 8, 16, 20];
export const count = 24;
export const tokens = Array.from({ length: count }, (_, i) => ((7 * i + 3) % count) + 0.5);
export function owner(hash: number, size: number) {
  const index = slots.findIndex((s, i) => i < size && s >= hash);
  return index === -1 ? 0 : index;
}
export const movingTokens = tokens.filter((t) => owner(t, 3) !== owner(t, 4));
export function infer(input: number[]) {
  function layer(values: number[], index: number) {
    return weights[index].map((row, i) => row.reduce((sum, w, j) => sum + w * values[j], bias[index][i]));
  }
  const features = layer(input, 0).map((x) => Math.max(0, x));
  const hidden = layer(features, 1).map((x) => Math.max(0, x));
  const logits = layer(hidden, 2);
  const peak = Math.max(...logits);
  const scores = logits.map((v) => Math.exp(v - peak));
  const sum = scores.reduce((a, b) => a + b, 0);
  return { hidden, output: scores.map((s) => s / sum), digit: logits.indexOf(peak) };
}
