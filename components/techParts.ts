import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  RingGeometry,
  MeshLambertMaterial,
  BoxGeometry,
  LinearFilter,
} from "three";
import type { Display } from "./labState";

export type Exhibit = {
  group: Group;
  update: (state: Display) => void;
  draw: (age: number, time: number, aim: number, still: boolean, focus: number) => void;
};
export const navy = 0x172e49,
  steel = 0x50749a,
  ice = 0xb5d9ef,
  white = 0xe5f1f2,
  coral = 0xff8767,
  mint = 0x66f2d7;
export const clamp = (x: number) => Math.max(0, Math.min(x, 1));
export const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
export function box(
  parent: Group,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  led = false,
) {
  const piece = new Mesh(
    new BoxGeometry(w, h, d),
    led ? new MeshBasicMaterial({ color }) : new MeshLambertMaterial({ color }),
  );
  piece.position.set(x, y, z);
  parent.add(piece);
  return piece;
}
export function shadow(parent: Group, x: number, y: number, w: number) {
  const shade = new Mesh(
    new RingGeometry(0, 1, 40),
    new MeshBasicMaterial({ color: 0x061629, transparent: true, opacity: 0.36, depthWrite: false }),
  );
  shade.scale.set(w, w * 0.14, 1);
  shade.position.set(x, y, -13);
  parent.add(shade);
  return shade;
}
// Rasterize only when the text changes. The plane stays attached to the hardware.
export function screen(parent: Group, w: number, h: number, x: number, y: number, z: number, width = 320) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * h) / w);
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: texture }));
  face.position.set(x, y, z);
  parent.add(face);
  return { ctx, texture, face };
}
