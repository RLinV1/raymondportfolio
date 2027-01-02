"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiCrosshair,
  FiGrid,
  FiPause,
  FiPlay,
  FiRotateCcw,
} from "react-icons/fi";
import "./arcade.css";

type Point = { x: number; y: number };
type Enemy = Point & { hp: number; speed: number; phase: number };
type Shot = Point & { dx: number; dy: number; life: number };
type Spark = Shot & { color: string };
type Mode = "ready" | "playing" | "paused" | "lost" | "won";
type Direction = "up" | "down" | "left" | "right";
type World = {
  width: number;
  height: number;
  player: Point;
  elapsed: number;
  hp: number;
  wave: number;
  kills: number;
  weapon: number;
  shots: Shot[];
  enemies: Enemy[];
  crates: Point[];
  sparks: Spark[];
  aim: number;
  cooldown: number;
  immune: number;
  step: number;
  attempts: number;
  cells: number[];
};

const arrows = { up: FiArrowUp, left: FiArrowLeft, down: FiArrowDown, right: FiArrowRight };
const keyDirections: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};
const paths = [
  [0.045, 0.65, 0.18, 0.23],
  [0.18, 0.69, 0.23, 0.15],
  [0.38, 0.28, 0.17, 0.56],
  [0.51, 0.28, 0.28, 0.19],
  [0.76, 0.14, 0.195, 0.4],
];
const cells = [
  [0.28, 0.765],
  [0.465, 0.58],
  [0.67, 0.376],
];
const tracks = [
  { from: [0.247, 0.615], to: [0.247, 0.92], pace: 2.7, phase: 0.02 },
  { from: [0.332, 0.635], to: [0.332, 0.91], pace: 3.3, phase: 0.44 },
  { from: [0.337, 0.65], to: [0.585, 0.65], pace: 2.4, phase: 0.14 },
  { from: [0.342, 0.505], to: [0.6, 0.505], pace: 2.85, phase: 0.54 },
  { from: [0.594, 0.2], to: [0.594, 0.54], pace: 3, phase: 0.04 },
  { from: [0.705, 0.21], to: [0.705, 0.55], pace: 2.6, phase: 0.57 },
  { from: [0.79, 0.3], to: [0.925, 0.46], pace: 3.4, phase: 0.35 },
];

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

function at(world: World, [x, y]: number[]): Point {
  return { x: x * world.width, y: y * world.height };
}

function freshWorld(survive: boolean, width: number, height: number): World {
  const world: World = {
    width,
    height,
    player: { x: 0, y: 0 },
    elapsed: 0,
    hp: 5,
    wave: 1,
    kills: 0,
    weapon: 0,
    shots: [],
    enemies: [],
    crates: [],
    sparks: [],
    aim: -0.5,
    cooldown: 0.2,
    immune: 0,
    step: 0,
    attempts: 1,
    cells: [],
  };
  world.player = at(world, survive ? [0.49, 0.54] : [0.11, 0.765]);
  if (survive) {
    world.crates = [
      [0.66, 0.42],
      [0.36, 0.72],
    ].map((point) => at(world, point));
    world.enemies = [
      [0.29, 0.35],
      [0.73, 0.29],
      [0.79, 0.57],
      [0.62, 0.79],
      [0.22, 0.61],
      [0.51, 0.2],
      [0.84, 0.72],
    ].map((point, index) => ({ ...at(world, point), hp: 1, speed: 18 + index * 1.65, phase: index * 2.5 }));
  }
  return world;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function box(ctx: CanvasRenderingContext2D, fill: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function grassland(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const rand = seededRandom(85);
  box(ctx, "#526f35", 0, 0, w, h);
  const grass = ["#62823e", "#59793a", "#648441", "#587338", "#557638"];
  const dirt = ["#a9955b", "#aa9c63", "#9d8e56", "#b0a06a"];
  for (let y = 0; y < h; y += 6) {
    for (let x = 0; x < w; x += 6) {
      const trail = Math.abs(x - (w * 0.39 + (y / h - 0.42) * 0.88 * w + Math.sin(y / 28) * 12));
      const colors = trail < 14 + rand() * 12 ? dirt : grass;
      box(ctx, colors[Math.floor(rand() * colors.length)], x, y, 6, 6);
      if (rand() < 0.105) {
        const shade = colors === grass ? "#789449" : "#b9ad77";
        box(ctx, shade, x + 2, y + 2, 1, 3);
        box(ctx, shade, x + 4, y + 3, 1, 2);
      }
    }
  }
  for (let i = 0; i < 74; i++) {
    const x = Math.round(rand() * w);
    const y = Math.round(rand() * h);
    box(ctx, "#678a44", x - 5, y - 1, 12, 4);
    box(ctx, "#527036", x, y - 3, 2, 4);
    box(ctx, i % 3 === 0 ? "#d7c56b" : "#9db05e", x, y - 4, 2, 2);
  }
  for (const [rx, ry] of [
    [0.2, 0.29],
    [0.75, 0.14],
    [0.66, 0.65],
    [0.15, 0.79],
    [0.91, 0.43],
    [0.48, 0.87],
  ]) {
    const x = Math.round(rx * w);
    const y = Math.round(ry * h);
    box(ctx, "#46582f", x - 6, y + 3, 21, 6);
    box(ctx, "#6f7356", x - 5, y - 3, 17, 9);
    box(ctx, "#96957a", x - 2, y - 6, 11, 5);
    box(ctx, "#acaa8d", x - 2, y - 6, 5, 3);
  }
  for (let i = 0; i < 36; i++) {
    const x = Math.round(((i % 18) / 17) * w + rand() * 13);
    const y = Math.round(i < 18 ? rand() * 23 : h - rand() * 18 + 4);
    const size = 15 + Math.floor(rand() * 15);
    box(ctx, "#385431", x - 11, y - 3, 25, 7);
    box(ctx, "#665130", x - 2, y - 9, 5, 12);
    box(ctx, "#355731", x - size / 2, y - size * 0.6, size, size * 0.55);
    box(ctx, "#426834", x - size * 0.39, y - size * 0.85, size * 0.78, size * 0.57);
    box(ctx, "#527b3b", x - size * 0.22, y - size, size * 0.44, size * 0.45);
    box(ctx, "#628844", x - size * 0.18, y - size, size * 0.28, 3);
  }
}

function circuitBoard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  box(ctx, "#101928", 0, 0, w, h);
  for (let x = 12; x < w; x += 12) for (let y = 12; y < h; y += 12) box(ctx, "#233044", x, y, 1, 1);
  const traces = [
    [
      [0.08, 0.23],
      [0.22, 0.23],
      [0.26, 0.17],
      [0.62, 0.17],
    ],
    [
      [0.1, 0.38],
      [0.21, 0.38],
      [0.28, 0.48],
      [0.28, 0.55],
    ],
    [
      [0.6, 0.7],
      [0.79, 0.7],
      [0.86, 0.61],
      [0.94, 0.61],
    ],
    [
      [0.45, 0.92],
      [0.68, 0.92],
      [0.79, 0.81],
      [0.94, 0.81],
    ],
  ];
  ctx.strokeStyle = "#31425c";
  ctx.lineWidth = 1.5;
  for (const trace of traces) {
    ctx.beginPath();
    trace.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * w, y * h) : ctx.lineTo(x * w, y * h)));
    ctx.stroke();
    for (const [x, y] of [trace[0], trace[trace.length - 1]]) {
      ctx.beginPath();
      ctx.arc(x * w, y * h, 3, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
  for (const [x, y, width, height] of paths)
    box(ctx, "#455e7a", x * w - 2, y * h - 2, width * w + 4, height * h + 4);
  for (const [x, y, width, height] of paths) box(ctx, "#22374c", x * w, y * h, width * w, height * h);
  ctx.save();
  ctx.beginPath();
  for (const [x, y, width, height] of paths) ctx.rect(x * w, y * h, width * w, height * h);
  ctx.clip();
  for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) box(ctx, "#ffffff0d", x, y, 15, 15);
  ctx.restore();

  for (const { from, to } of tracks) {
    ctx.strokeStyle = "#f692886e";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(from[0] * w, from[1] * h);
    ctx.lineTo(to[0] * w, to[1] * h);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [x, y] of [from, to]) box(ctx, "#c07171", x * w - 2, y * h - 2, 4, 4);
  }
  const zone = (label: string, x: number, y: number, width: number, height: number, color: string) => {
    box(ctx, color + "32", x * w, y * h, width * w, height * h);
    ctx.strokeStyle = color + "aa";
    ctx.strokeRect(x * w + 0.5, y * h + 0.5, width * w - 1, height * h - 1);
    ctx.fillStyle = color;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, (x + width / 2) * w, (y + height) * h - 8);
  };
  zone("START", 0.052, 0.66, 0.122, 0.21, "#7badff");
  zone("EXIT", 0.843, 0.15, 0.104, 0.14, "#71efc8");
}

function drawSprite(ctx: CanvasRenderingContext2D, x: number, y: number, stride: number, enemy: boolean) {
  x = Math.round(x);
  y = Math.round(y);
  const sway = Math.round(Math.sin(stride) * 2);
  box(ctx, "#20362178", x - 8, y + 4, 17, 7);
  box(ctx, "#263932", x - 5, y + 3, 4, 6 + sway);
  box(ctx, "#263932", x + 1, y + 3, 4, 6 - sway);
  box(ctx, enemy ? "#463642" : "#22394e", x - 7, y - 4, 14, 9);
  box(ctx, enemy ? "#995454" : "#508da9", x - 5, y - 3, 10, 7);
  box(ctx, enemy ? "#7d9e58" : "#e4ac72", x - 4, y - 10, 8, 8);
  box(ctx, enemy ? "#567848" : "#bb9659", x - 5, y - 12, 10, 4);
  box(ctx, enemy ? "#a6b86f" : "#eac77e", x - 4, y - 12, 7, 2);
  box(ctx, enemy ? "#f4ba6e" : "#313c3a", x - 3, y - 7, 2, 2);
  box(ctx, enemy ? "#f4ba6e" : "#313c3a", x + 2, y - 7, 2, 2);
  box(ctx, enemy ? "#9eb364" : "#efd28b", x - 8, y - 1 + sway, 3, 4);
  box(ctx, enemy ? "#9eb364" : "#efd28b", x + 5, y - 1 - sway, 3, 4);
  if (!enemy) box(ctx, "#d6b474", x - 3, y, 6, 2);
}

function drawCrate(ctx: CanvasRenderingContext2D, point: Point) {
  const x = Math.round(point.x);
  const y = Math.round(point.y);
  box(ctx, "#25352377", x - 10, y + 4, 24, 9);
  box(ctx, "#552f2a", x - 10, y - 8, 20, 18);
  box(ctx, "#ac3f37", x - 9, y - 5, 18, 12);
  box(ctx, "#e5765a", x - 9, y - 8, 18, 5);
  box(ctx, "#f4ae87", x - 9, y - 8, 18, 2);
  box(ctx, "#71392e", x - 6, y - 6, 2, 13);
  box(ctx, "#71392e", x + 4, y - 6, 2, 13);
  box(ctx, "#ffe894", x - 1, y - 4, 2, 8);
  box(ctx, "#ffe894", x - 4, y - 1, 8, 2);
}

function hazard(world: World, track: (typeof tracks)[number]) {
  const fraction = (world.elapsed / track.pace + track.phase) % 1;
  const t = 1 - Math.abs(2 * fraction - 1);
  return at(
    world,
    track.from.map((value, i) => value + t * (track.to[i] - value)),
  );
}

function draw(ctx: CanvasRenderingContext2D, ground: HTMLCanvasElement, world: World, survive: boolean) {
  ctx.drawImage(ground, 0, 0);
  const { player, elapsed } = world;
  if (survive) {
    for (const point of world.crates) drawCrate(ctx, point);
    for (const enemy of world.enemies) drawSprite(ctx, enemy.x, enemy.y, elapsed * 9 + enemy.phase, true);
    for (const shot of world.shots) {
      box(ctx, "#e99f59", shot.x - 2 - shot.dx / 80, shot.y - shot.dy / 80, 5, 3);
      box(ctx, "#ffec9d", shot.x - 2, shot.y - 1, 5, 3);
    }
    if (world.immune <= 0 || Math.floor(elapsed * 12) % 2 === 0) {
      drawSprite(ctx, player.x, player.y, world.step, false);
      ctx.save();
      ctx.translate(player.x + 2, player.y);
      ctx.rotate(world.aim);
      box(ctx, "#24342f", 4, -2, 12 + world.weapon, 5);
      box(ctx, "#cdd7be", 9, -2, 7 + world.weapon, 2);
      ctx.restore();
    }
  } else {
    for (const [index, cell] of cells.entries()) {
      if (world.cells.includes(index)) continue;
      const { x, y } = at(world, cell);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      box(ctx, "#f8c57528", -9, -9, 18, 18);
      box(ctx, "#f8c575", -5, -5, 10, 10);
      box(ctx, "#fff1bd", -3, -3, 4, 4);
      ctx.restore();
    }
    for (const track of tracks) {
      const { x, y } = hazard(world, track);
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#fa796334";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ff806d";
      ctx.fill();
      box(ctx, "#ffe0cb", x - 2, y - 2, 4, 4);
    }
    if (world.cells.length === cells.length) {
      ctx.strokeStyle = "#94ffdc";
      ctx.strokeRect(world.width * 0.845, world.height * 0.154, world.width * 0.099, world.height * 0.131);
    }
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    box(ctx, "#4ee7de44", x - 10, y - 10, 20, 20);
    box(ctx, "#5fffee", x - 7, y - 7, 14, 14);
    box(ctx, "#126269", x - 4, y - 4, 8, 8);
    box(ctx, "#bcfff4", x - 2, y - 2, 4, 4);
  }
  for (const spark of world.sparks) box(ctx, spark.color, spark.x, spark.y, 2, 2);
}

function burst(world: World, center: Point, color: string) {
  for (let n = 0; n < 8; n++) {
    const angle = (n / 8) * Math.PI * 2 + world.elapsed;
    world.sparks.push({ ...center, dx: Math.cos(angle) * 36, dy: Math.sin(angle) * 36, life: 0.35, color });
  }
}

function nextWave(world: World, random: () => number) {
  world.wave++;
  for (let i = 0; i < Math.min(5 + world.wave * 2, 24); i++) {
    if (world.enemies.length >= 54) break;
    const along = 0.12 + random() * 0.76;
    const side = i % 4;
    world.enemies.push({
      ...at(
        world,
        [
          [0.04, along],
          [0.96, along],
          [along, 0.07],
          [along, 0.93],
        ][side],
      ),
      hp: 1 + Number(world.wave >= 4 && i % 3 === 0),
      speed: Math.min(56, 22 + world.wave * 2 + random() * 12),
      phase: random() * 6,
    });
  }
  if (world.crates.length < 3) world.crates.push(at(world, [0.18 + random() * 0.64, 0.2 + random() * 0.6]));
}

function runSurvival(world: World, direction: Point, dt: number, random: () => number) {
  const { player } = world;
  player.x = clamp(player.x + direction.x * 98 * dt, 14, world.width - 14);
  player.y = clamp(player.y + direction.y * 98 * dt, 17, world.height - 11);
  if (direction.x || direction.y) world.step += dt * 15;
  if (world.elapsed >= world.wave * 11) nextWave(world, random);
  world.crates = world.crates.filter((crate) => {
    if (distance(crate, player) > 15) return true;
    world.weapon = Math.min(3, world.weapon + 1);
    world.hp = Math.min(5, world.hp + 1);
    burst(world, crate, "#ffe894");
    return false;
  });
  world.immune = Math.max(0, world.immune - dt);
  let nearest: Enemy | undefined;
  let nearestDistance = Infinity;
  for (const enemy of world.enemies) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const range = Math.hypot(dx, dy);
    if (range < nearestDistance) {
      nearest = enemy;
      nearestDistance = range;
    }
    if (range <= 14) {
      if (world.immune <= 0) {
        world.hp--;
        world.immune = 1.15;
        burst(world, player, "#f7a485");
      }
      continue;
    }
    enemy.x += (dx / range) * enemy.speed * dt;
    enemy.y += (dy / range) * enemy.speed * dt;
  }
  world.cooldown -= dt;
  if (nearest) {
    world.aim = Math.atan2(nearest.y - player.y, nearest.x - player.x);
    if (world.cooldown <= 0) {
      world.cooldown = [0.52, 0.31, 0.29, 0.22][world.weapon];
      for (const offset of world.weapon >= 2 ? [-0.2, 0, 0.2] : [0]) {
        const x = Math.cos(world.aim + offset);
        const y = Math.sin(world.aim + offset);
        world.shots.push({ x: player.x + x * 14, y: player.y + y * 14, dx: x * 275, dy: y * 275, life: 1.1 });
      }
    }
  }
  world.shots = world.shots.filter((shot) => {
    const previous = { x: shot.x, y: shot.y };
    shot.x += shot.dx * dt;
    shot.y += shot.dy * dt;
    shot.life -= dt;
    if (shot.life <= 0 || shot.x < 0 || shot.y < 0 || shot.x > world.width || shot.y > world.height)
      return false;
    const enemy = world.enemies.find(
      (target) => target.hp > 0 && (distance(shot, target) < 9 || distance(previous, target) < 9),
    );
    if (!enemy) return true;
    enemy.hp--;
    burst(world, enemy, enemy.hp ? "#adbe74" : "#edce86");
    if (!enemy.hp) world.kills++;
    return false;
  });
  world.enemies = world.enemies.filter((enemy) => enemy.hp > 0);
  return world.hp <= 0 ? "lost" : undefined;
}

function runCircuit(world: World, direction: Point, dt: number) {
  const { player, width, height } = world;
  const speed = (width > 400 ? 115 : 96) * dt;
  const fits = (x: number, y: number) =>
    [
      [-6, -6],
      [-6, 6],
      [6, -6],
      [6, 6],
    ].every(([ox, oy]) =>
      paths.some(
        ([left, top, w, h]) =>
          (x + ox) / width >= left &&
          (x + ox) / width <= left + w &&
          (y + oy) / height >= top &&
          (y + oy) / height <= top + h,
      ),
    );
  const x = player.x + direction.x * speed;
  const y = player.y + direction.y * speed;
  if (fits(x, player.y)) player.x = x;
  if (fits(player.x, y)) player.y = y;
  if (tracks.some((track) => distance(player, hazard(world, track)) < 13)) {
    burst(world, player, "#ff947e");
    world.player = at(world, [0.11, 0.765]);
    world.cells = [];
    world.attempts++;
    world.elapsed = 0;
    return;
  }
  for (const [index, cell] of cells.entries()) {
    if (!world.cells.includes(index) && distance(player, at(world, cell)) < 15) {
      world.cells.push(index);
      burst(world, at(world, cell), "#ffe49f");
    }
  }
  if (world.cells.length === cells.length && player.x > width * 0.843 && player.y < height * 0.29)
    return "won";
}

const weapons = ["Carbine", "Rapid fire", "Triple shot", "Rapid spread"];

export default function ArcadeDemo({ survive }: { survive: boolean }) {
  const shell = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mode = useRef<Mode>("ready");
  const [phase, setPhase] = useState<Mode>("ready");
  const [stats, setStats] = useState(() => ({ hp: 5, wave: 1, kills: 0, weapon: 0, attempts: 1, cells: 0 }));
  const keyboard = useRef(new Set<string>());
  const touch = useRef(new Map<number, Direction>());
  const drag = useRef<{ x: number; y: number; id: number; dx: number; dy: number }>();
  const game = useRef<{ start: () => void; pause: () => void }>();

  useEffect(() => {
    const surface = canvas.current;
    const root = shell.current;
    const ctx = surface?.getContext("2d", { alpha: false });
    if (!surface || !root || !ctx) return;
    const ground = document.createElement("canvas");
    const backdrop = ground.getContext("2d");
    if (!backdrop) return;
    const container = root.closest(".demo-container");
    let world = freshWorld(survive, 480, 270);
    let random = seededRandom(52);
    let frame = 0;
    let last = 0;
    let lastStats = "";

    function publish() {
      const { hp, wave, kills, weapon, attempts, cells } = world;
      const key = [hp, wave, kills, weapon, attempts, cells.length].join("/");
      if (lastStats === key) return;
      lastStats = key;
      setStats({ hp, wave, kills, weapon, attempts, cells: cells.length });
    }

    function clearInput() {
      keyboard.current.clear();
      touch.current.clear();
      drag.current = undefined;
    }

    function stop(next: Mode) {
      mode.current = next;
      setPhase(next);
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      clearInput();
    }

    function hidden() {
      return document.hidden || !!container?.hasAttribute("hidden");
    }

    function tick(now: number) {
      if (mode.current !== "playing") return;
      if (hidden()) {
        stop("paused");
        return;
      }
      const dt = last ? Math.min(0.033, (now - last) / 1000) : 0;
      last = now;
      const pressed = new Set([
        ...Array.from(keyboard.current, (key) => keyDirections[key]),
        ...touch.current.values(),
      ]);
      const x = Number(pressed.has("right")) - Number(pressed.has("left")) + (drag.current?.dx || 0);
      const y = Number(pressed.has("down")) - Number(pressed.has("up")) + (drag.current?.dy || 0);
      const length = Math.max(1, Math.hypot(x, y));
      const direction = { x: x / length, y: y / length };
      world.elapsed += dt;
      const result = survive ? runSurvival(world, direction, dt, random) : runCircuit(world, direction, dt);
      world.sparks = world.sparks.filter((spark) => {
        spark.x += spark.dx * dt;
        spark.y += spark.dy * dt;
        spark.life -= dt;
        return spark.life > 0;
      });
      draw(ctx!, ground, world, survive);
      publish();
      if (result) stop(result);
      else frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!root!.clientWidth || !surface!.clientWidth || !surface!.clientHeight) return;
      const compact = root!.clientWidth < 460;
      const width = compact ? 340 : 480;
      const height = compact ? 334 : 270;
      if (
        ground.width === width &&
        ground.height === height &&
        surface!.width === width &&
        surface!.height === height
      )
        return;
      const scale = (point: Point) => {
        point.x *= width / world.width;
        point.y *= height / world.height;
      };
      for (const point of [world.player, ...world.enemies, ...world.crates, ...world.shots, ...world.sparks])
        scale(point);
      world.width = width;
      world.height = height;
      ground.width = surface!.width = width;
      ground.height = surface!.height = height;
      if (survive) grassland(backdrop!, width, height);
      else circuitBoard(backdrop!, width, height);
      draw(ctx!, ground, world, survive);
    }

    const pause = () => {
      if (mode.current === "playing") stop("paused");
    };
    const pauseWhenHidden = () => {
      if (hidden()) pause();
    };
    const onKeyUp = (e: KeyboardEvent) => keyboard.current.delete(e.code);
    game.current = {
      start: () => {
        if (mode.current === "playing" || hidden()) return;
        if (mode.current !== "paused") {
          world = freshWorld(survive, world.width, world.height);
          random = seededRandom(52);
        }
        root.focus({ preventScroll: true });
        clearInput();
        mode.current = "playing";
        setPhase("playing");
        publish();
        draw(ctx, ground, world, survive);
        frame = requestAnimationFrame(tick);
      },
      pause,
    };
    mode.current = "ready";
    setPhase("ready");
    resize();
    publish();
    const sizes = new ResizeObserver(resize);
    sizes.observe(surface);
    const visibility = new MutationObserver(pauseWhenHidden);
    if (container) visibility.observe(container, { attributes: true, attributeFilter: ["hidden"] });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      game.current = undefined;
      cancelAnimationFrame(frame);
      clearInput();
      sizes.disconnect();
      visibility.disconnect();
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [survive]);

  function movePointer(e: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current.dx = clamp((e.clientX - drag.current.x) / 28, -1, 1);
    drag.current.dy = clamp((e.clientY - drag.current.y) / 28, -1, 1);
  }

  const Action = phase === "playing" ? FiPause : phase === "lost" || phase === "won" ? FiRotateCcw : FiPlay;
  const actionText = { ready: "Play", playing: "Pause", paused: "Resume", lost: "Retry", won: "Replay" }[
    phase
  ];
  const Icon = survive ? FiCrosshair : FiGrid;
  const title = survive ? "Survive the Infected" : "Circuit Crossing";

  return (
    <section
      ref={shell}
      className="arcade-demo"
      data-survival={survive}
      tabIndex={0}
      aria-label={title}
      onKeyDown={(e) => {
        if (mode.current === "playing" && keyDirections[e.code] && !e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          keyboard.current.add(e.code);
        }
        if (e.code === "KeyP" && !e.repeat && (mode.current === "playing" || mode.current === "paused")) {
          if (mode.current === "playing") game.current?.pause();
          else game.current?.start();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) keyboard.current.clear();
      }}
    >
      <header className="arcade-header">
        <h2>
          <span className="arcade-emblem">
            <Icon aria-hidden />
          </span>
          {title}
        </h2>
        <button
          className="arcade-action"
          onClick={() => (phase === "playing" ? game.current?.pause() : game.current?.start())}
        >
          <Action aria-hidden />
          {actionText}
        </button>
      </header>
      <div className="arcade-stage">
        <div className="arcade-board">
          <canvas
            ref={canvas}
            aria-label={
              survive
                ? "Grassland arena with infected enemies and red supply crates"
                : "Circuit board with a winding path, red drones, and three amber cells"
            }
            onPointerDown={(e) => {
              if (mode.current !== "playing" || e.button !== 0 || drag.current) return;
              shell.current?.focus({ preventScroll: true });
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
            }}
            onPointerMove={movePointer}
            onLostPointerCapture={(e) => {
              if (drag.current?.id === e.pointerId) drag.current = undefined;
            }}
          />
          {(phase === "lost" || phase === "won" || phase === "paused") && (
            <div className="arcade-result" role="status">
              <strong>
                {phase === "paused" ? "Paused" : phase === "lost" ? "Run over" : "Circuit cleared"}
              </strong>
              {phase === "lost" && (
                <span>
                  Wave {stats.wave} · {stats.kills} defeated
                </span>
              )}
              {phase === "won" && (
                <span>
                  {stats.attempts} {stats.attempts === 1 ? "attempt" : "attempts"}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <footer className="arcade-footer">
        <div className="arcade-readout">
          <dl className="arcade-stats">
            {survive ? (
              <>
                <div>
                  <dt>Wave</dt>
                  <dd>{stats.wave}</dd>
                </div>
                <div>
                  <dt>Health</dt>
                  <dd>{stats.hp}/5</dd>
                </div>
                <div>
                  <dt>Defeated</dt>
                  <dd>{stats.kills}</dd>
                </div>
                <div>
                  <dt>Weapon</dt>
                  <dd>{weapons[stats.weapon]}</dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt>Cells</dt>
                  <dd>{stats.cells}/3</dd>
                </div>
                <div>
                  <dt>Attempt</dt>
                  <dd>{stats.attempts}</dd>
                </div>
              </>
            )}
          </dl>
          <p className="arcade-hint">
            {survive
              ? "Auto-fire · Red crates upgrade your weapon"
              : "Collect all three cells and reach the exit"}
          </p>
        </div>
        <p className="arcade-keyboard">
          <kbd>WASD</kbd> <span>or</span> <kbd>↑ ← ↓ →</kbd>
          <span>Move</span>
        </p>
        <div className="arcade-pad" aria-label="Movement controls">
          {(Object.entries(arrows) as [Direction, typeof FiArrowUp][]).map(([direction, Arrow]) => (
            <button
              key={direction}
              data-direction={direction}
              aria-label={`Move ${direction}`}
              onPointerDown={(e) => {
                if (mode.current !== "playing") return;
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                touch.current.set(e.pointerId, direction);
              }}
              onLostPointerCapture={(e) => touch.current.delete(e.pointerId)}
            >
              <Arrow aria-hidden />
            </button>
          ))}
        </div>
      </footer>
    </section>
  );
}
