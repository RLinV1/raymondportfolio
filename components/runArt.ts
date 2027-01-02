import type { Spot } from "./catPlayer";

type Ink = CanvasRenderingContext2D;
export type Enemy = Spot & { home: Spot; health: number; boss: boolean; wing: boolean; flash: number };
export type Bolt = Spot & { dx: number; dy: number; age: number };
export type Speck = Spot & { dx: number; dy: number; life: number; color: string };

function stamp(ctx: Ink, art: string[], colors: string[]) {
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      const ink = colors[Number(line[x])];
      if (ink) {
        ctx.fillStyle = ink;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

const gold = [
  "    11       ",
  "  122211   1 ",
  " 12333221 12 ",
  "123433322122 ",
  "123333322222 ",
  " 12255521122 ",
  "   1111   11 ",
];
const bat = [
  "1    1   1    1",
  "11   11 11   11",
  "121  12221  121",
  "122112222211221",
  "132222121222231",
  "113224424422311",
  " 1112211122111 ",
  "   112333211   ",
  "     11111     ",
];
const jelly = [
  "    11111    ",
  "  112222211  ",
  " 12333222221 ",
  " 13322222221 ",
  "1222122212221",
  "1224142414221",
  "1222222222221",
  " 13333333331 ",
  "  111111111  ",
];
const goldColors = ["", "#853d29", "#fb9038", "#ffd95e", "#20203c", "#fff7d7"];

export function drawEnemy(ctx: Ink, e: Enemy, t: number) {
  const s = e.boss ? 2.35 : 1.18;
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));
  ctx.scale(s, s);
  if (e.flash > 0) ctx.globalAlpha = 0.42;
  ctx.translate(-7, -5);
  if (e.wing) {
    stamp(ctx, bat, ["", "#261738", e.boss ? "#fa6185" : "#ad71ed", "#7045bb", "#ffec84"]);
    if (Math.sin(t * 17) > 0) {
      ctx.fillStyle = "#cc99ff";
      ctx.fillRect(0, -2, 2, 3);
      ctx.fillRect(13, -2, 2, 3);
    }
  } else {
    stamp(ctx, jelly, ["", "#451d46", "#ef627b", "#ffa18b", "#fff5b3"]);
    ctx.fillStyle = "#ff8f99";
    for (let i = 0; i < 4; i++) ctx.fillRect(2 + 3 * i, 9, 1, Math.round(2 + Math.sin(t * 8 + i)));
  }
  ctx.restore();
  if (e.boss) {
    ctx.fillStyle = "#21142f";
    ctx.fillRect(e.x - 14, e.y - 19, 28, 3);
    ctx.fillStyle = "#ff779d";
    ctx.fillRect(e.x - 13, e.y - 18, (26 * e.health) / 8, 1);
  }
}

export function drawPlatform(ctx: Ink, p: Spot, ruins: boolean, fish: boolean, t: number) {
  const x = p.x - 17,
    y = p.y;
  ctx.fillStyle = "#101932";
  ctx.fillRect(x, y, 34, 5);
  ctx.fillRect(x + 4, y + 5, 24, 2);
  ctx.fillRect(x + 8, y + 7, 10, 2);
  ctx.fillStyle = ruins ? "#674389" : "#365878";
  ctx.fillRect(x + 1, y + 1, 32, 3);
  ctx.fillRect(x + 5, y + 4, 10, 2);
  ctx.fillRect(x + 18, y + 4, 6, 1);
  ctx.fillStyle = ruins ? "#c9a2fa" : "#8ad6cc";
  ctx.fillRect(x, y, 34, 1);
  ctx.fillRect(x + 2, y - 1, 6, 1);
  ctx.fillRect(x + 23, y - 1, 7, 1);
  ctx.fillStyle = "#fff1c4";
  ctx.fillRect(x + 11, y, 6, 1);
  if (fish) {
    ctx.save();
    ctx.translate(p.x - 6, p.y - 16 + Math.round(Math.sin(t * 3 + x) * 1.5));
    stamp(ctx, gold, goldColors);
    ctx.restore();
  }
}

export function drawGate(ctx: Ink, x: number, y: number, t: number, radius: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#291752";
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const a = t * (2 + i * 0.18) + i * 2;
    ctx.ellipse(0, 0, 15 - i * 2.6, 22 - i * 3.9, 0, a, a + 5);
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = ["#a775ef", "#e8c4ff", "#8865ec", "#7051c3", "#4c3487"][i];
    ctx.stroke();
  }
  for (let i = 0; i < 20; i++) {
    const a = t + i * 1.6,
      r = 18 + 4 * Math.sin(i * 2 + t);
    ctx.fillStyle = i % 2 ? "#aaf1ff" : "#f4cdff";
    ctx.fillRect(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 1.35), 1, 1);
  }
  ctx.restore();
}

export function drawWeapon(ctx: Ink, cat: Spot, face: number, bolt: Bolt | null) {
  const x = cat.x + face * 5,
    y = cat.y - 9;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  ctx.fillStyle = "#132239";
  ctx.fillRect(-3, -2, 13, 5);
  ctx.fillStyle = "#53ccb9";
  ctx.fillRect(-2, -1, 10, 2);
  ctx.fillStyle = "#f8b26c";
  ctx.fillRect(-2, 1, 4, 2);
  ctx.fillStyle = "#d4ebfe";
  ctx.fillRect(8, -2, 2, 4);
  ctx.restore();
  if (!bolt) return;
  ctx.beginPath();
  ctx.moveTo(x + face * 9, y);
  ctx.lineTo(bolt.x, bolt.y);
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = "#a2ede4";
  ctx.stroke();
  ctx.save();
  ctx.translate(bolt.x, bolt.y);
  ctx.rotate(Math.atan2(bolt.dy, bolt.dx));
  ctx.fillStyle = "#ffd279";
  ctx.fillRect(-6, -0.8, 7, 1.6);
  ctx.fillStyle = "#ecffff";
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(-2, -3);
  ctx.lineTo(-1, 0);
  ctx.lineTo(-2, 3);
  ctx.fill();
  ctx.restore();
}
