import type { Spot } from "./catPlayer";

// A new set of stepping stones per floor. Keep every gap within a double jump.
export function makeRoom(floor: number) {
  const platforms: Spot[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const offset = (row % 2 ? 1 : -1) * (5 + Math.random() * 9);
      platforms.push({
        x: Math.round(44 + col * 72 + offset),
        y: Math.round(165 - 54 * row + Math.random() * 14),
      });
    }
  }
  const candidates = platforms.slice(2);
  const spawns = Array.from({ length: floor + 3 }, () => {
    const perch = candidates.splice(Math.floor(Math.random() * candidates.length), 1)[0];
    return { x: perch.x, y: perch.y - 14 };
  });
  return { platforms, spawns };
}

// Paint the distant ruins once per room, behind the animated sprites.
export function paintRuins(canvas: HTMLCanvasElement, floor: number) {
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 224);
  gradient.addColorStop(0, "#0b102a");
  gradient.addColorStop(0.54, ["#514692", "#266488", "#823959"][floor - 1]);
  gradient.addColorStop(1, "#0d1025");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 448, 224);
  const mx = 115 + Math.floor(Math.random() * 218);
  for (let y = -24; y <= 24; y++) {
    const w = Math.round(Math.sqrt(576 - y * y));
    ctx.fillStyle = y < 8 ? "#edd6f2" : "#c5a8df";
    ctx.fillRect(mx - w, 57 + y, 2 * w, 1);
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ["#343465", "#25234b", "#14172f"][i];
    for (let x = 0; x < 448; x += 3) {
      const y =
        80 + i * 33 + Math.floor(Math.sin(x / 24 + i) * 14 + Math.sin(x / 13) * 8 + Math.random() * 6);
      ctx.fillRect(x, y, 3, 224 - y);
    }
  }
  for (let x = 0; x < 448; x += 42) {
    const y = 62 + Math.floor(Math.random() * 92);
    ctx.fillStyle = "#191c39";
    ctx.fillRect(x, y, 21, 202 - y);
    ctx.fillRect(x - 3, y - 3, 27, 6);
    ctx.fillStyle = "#353358";
    ctx.fillRect(x, y + 4, 3, 185 - y);
    ctx.fillRect(x - 3, y - 4, 27, 2);
    for (let j = y + 11; j < 179; j += 16) {
      ctx.fillStyle = Math.random() > 0.65 ? "#e29e79" : "#10142a";
      ctx.fillRect(x + 9, j, 4, 7);
    }
  }
  ctx.fillStyle = "#0c1025";
  ctx.fillRect(0, 194, 448, 30);
  ctx.fillStyle = "#965cbe";
  ctx.fillRect(0, 194, 448, 1);
}
