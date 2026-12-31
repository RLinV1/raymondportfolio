import type { Interest } from "./models";

// World coordinates shared by the meshes and their keyboard/touch targets.
export const spots: Record<Interest, [number, number, number, number, number]> = {
  "AI & Machine Learning": [-5, 2.4, 0.48, 8, 7],
  Network: [-2, 10, 0.44, 9, 7],
  Languages: [-14, 3, 0.63, 9.5, 9],
  Database: [3.2, 2.7, 0.49, 7, 7.6],
  DDIA: [-14, -7.4, 0.56, 7.8, 9],
  Badminton: [3, -7.8, 0.42, 8.8, 8],
  Basketball: [12, -7.7, 0.53, 9, 9],
};
