import { Group, InstancedMesh, Matrix4, MeshLambertMaterial, BoxGeometry, Color } from "three";
import { Blocks } from "./models";
import { box, shadow, screen, navy, steel, ice, white, coral, mint, clamp, type Exhibit } from "./techParts";

export function computer(): Exhibit {
  const group = new Group(),
    machine = new Group();
  group.add(machine);
  shadow(group, 0, -12.6, 16);
  const body = new Blocks(),
    add = body.add.bind(body);
  // Recessed CRT, stepped bezel, vents and a pedestal.
  add(steel, 0, 3.4, -3.8, 26, 16, 6);
  add(ice, 0, 3.4, -1.6, 30.8, 18, 4);
  add(white, 0, 3.4, 0.2, 32, 18.6, 4.8);
  add(steel, 0, 3.9, 2.65, 30, 16.2, 0.6);
  add(navy, 0, 3.9, 2.98, 29.5, 15.7, 0.5);
  add(steel, 0, -6, 0, 18, 2.4, 6);
  add(ice, 0, -7, 0, 25, 0.9, 7);
  add(coral, 13.7, -5.04, 2.75, 1.9, 0.74, 0.55);
  for (let i = 0; i < 8; i++) add(steel, -13.5 + i * 0.55, -5, 2.7, 0.24, 0.68, 0.32);
  for (let i = 0; i < 5; i++) add(navy, 16.02, 7 - i, 0, 0.16, 0.29, 3);
  machine.add(body.mesh());
  const led = box(machine, mint, 11.7, -5, 2.75, 0.62, 0.44, 0.4, true);
  const { ctx, texture } = screen(machine, 28.8, 15, 0, 3.9, 3.25, 1080);
  const keyboard = new Group();
  machine.add(keyboard);
  keyboard.position.set(0, -7.6, 8.8);
  keyboard.rotation.x = 0.26;
  box(keyboard, ice, 0, 0, 0, 29, 1.15, 9.8);
  box(keyboard, navy, 0, 0.6, 0, 27.8, 0.2, 8.6);
  const keys = new InstancedMesh(new BoxGeometry(1.54, 0.84, 1.35), new MeshLambertMaterial(), 60);
  keyboard.add(keys);
  const matrix = new Matrix4();
  function key(i: number, pressed: boolean) {
    matrix.makeTranslation(
      ((i % 15) - 7) * 1.8 + (Math.floor(i / 15) % 2) * 0.23,
      pressed ? 0.79 : 1.05,
      (Math.floor(i / 15) - 1.5) * 2,
    );
    keys.setMatrixAt(i, matrix);
    keys.setColorAt(
      i,
      new Color(pressed ? mint : i === 44 ? coral : i % 15 === 0 || i % 15 === 14 ? steel : white),
    );
    keys.instanceMatrix.needsUpdate = true;
    keys.instanceColor!.needsUpdate = true;
  }
  for (let i = 0; i < keys.count; i++) key(i, false);
  let source = "",
    lang = "",
    last = -1,
    pressed = -1;
  function type(n: number) {
    if (n === last) return;
    last = n;
    if (pressed >= 0) key(pressed, false);
    pressed = n < source.length ? (n * 17 + source.charCodeAt(n)) % 60 : -1;
    if (pressed >= 0) key(pressed, true);
    led.material.color.set(pressed < 0 ? mint : coral);
    ctx.fillStyle = "#071626";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (!source) {
      ctx.fillStyle = "#8cf5dc";
      ctx.font = "bold 330px monospace";
      ctx.fillText(">_", 200, 350);
      texture.needsUpdate = true;
      return;
    }
    ctx.fillStyle = "#142d46";
    ctx.fillRect(0, 0, 1080, 62);
    ctx.font = "bold 34px monospace";
    ctx.fillStyle = "#98e0f8";
    ctx.fillText(">_  " + lang, 34, 43);
    const lines = source.slice(0, n).split("\n");
    const font = Math.min(44, Math.floor(1600 / Math.max(...source.split("\n").map((line) => line.length))));
    ctx.font = "bold " + font + "px monospace";
    lines.forEach((line, i) => {
      let x = 32;
      const y = 116 + i * 53;
      for (const part of line.split(
        /(\b(?:class|public|static|void|int|return|def|func|function|package|import|const|print|printf|console|fmt|main)\b|\d+)/,
      )) {
        ctx.fillStyle = /^\d/.test(part) ? "#80f9e0" : /^[a-z]+$/.test(part) ? "#ffc288" : "#e3efff";
        ctx.fillText(part, x, y);
        x += ctx.measureText(part).width;
      }
      if (i === lines.length - 1 && pressed >= 0) {
        ctx.fillStyle = "#92f2dd";
        ctx.fillRect(x, y - font * 0.8, font * 0.48, font);
      }
    });
    if (pressed < 0) {
      ctx.fillStyle = "#86f2d4";
      ctx.fillText("Output → 6", 32, ctx.canvas.height - 25);
    }
    texture.needsUpdate = true;
  }
  return {
    group,
    update(s) {
      if (s.name === "Languages") {
        source = s.source;
        lang = s.language;
        last = -1;
      }
    },
    draw(age, time, aim, still) {
      machine.rotation.set(0.165, -0.17 + aim * 0.17 + (still ? 0 : Math.sin(time * 0.75) * 0.042), 0);
      type(still ? source.length : Math.min(source.length, Math.floor(age * 32)));
    },
  };
}

export function robot(): Exhibit {
  const group = new Group(),
    floating = new Group(),
    head = new Group();
  group.add(floating);
  floating.add(head);
  const shade = shadow(group, 0, -12, 7.5);
  const shell = new Blocks(),
    add = shell.add.bind(shell);
  add(ice, 0, 0, -2, 14, 10, 7);
  add(white, 0, 0, 0, 15.4, 10.4, 7.8);
  add(steel, 0, 0, 3.95, 14, 8.9, 0.5);
  add(0x0c2037, 0, 0, 4.31, 13.5, 8.3, 0.5);
  for (const side of [-1, 1]) {
    add(steel, side * 8.3, 0, 0, 1.7, 5.2, 5.4);
    add(ice, side * 9.2, 0, 0, 0.7, 3.8, 4);
    add(0xf99893, side * 4.5, -0.84, 4.6, 1.28, 0.46, 0.22);
  }
  head.add(shell.mesh());
  const aerial = new Group();
  aerial.position.y = 5;
  head.add(aerial);
  box(aerial, steel, 0, 1, 0, 0.55, 2.6, 0.55);
  const beacon = box(aerial, coral, 0, 2.75, 0, 1.7, 1.7, 1.7, true);
  const eyes = [-1, 1].map((s) => box(head, mint, s * 3, 1, 4.7, 1.52, 2.15, 0.28, true));
  const mouth = Array.from({ length: 5 }, (_, i) =>
    box(head, ice, (i - 2) * 0.72, -1.63, 4.7, 0.61, 0.42, 0.28, true),
  );
  box(floating, steel, 0, -5.6, 0, 5, 1.9, 4);
  box(floating, white, 0, -7.12, 0, 8.8, 3.1, 5);
  box(floating, steel, 0, -8.9, 0, 6.4, 0.72, 4);
  const glow = box(floating, mint, 0, -7, 2.6, 2.2, 0.58, 0.35, true);
  const arms = [-1, 1].map((side) => {
    const arm = new Group();
    arm.position.set(5 * side, -6.2, 0);
    floating.add(arm);
    box(arm, steel, side, 0, 0, 3, 1.35, 1.5);
    box(arm, ice, side * 2.8, -0.15, 0, 2.65, 2.9, 3);
    return arm;
  });
  let mode = "idle";
  return {
    group,
    update(s) {
      if (s.name === "AI & Machine Learning") mode = s.mode;
    },
    draw(age, time, aim, still) {
      const thinking = mode === "thinking",
        speech = mode === "talking" && age < 2.1;
      const t = still ? 0 : time;
      const wave = still ? 0 : Math.sin(Math.PI * clamp(age / 1.55));
      const bounce = Math.sin(t * 2) * 0.45;
      floating.position.y = -1.15 + bounce;
      shade.scale.x = 7.5 - bounce * 0.8;
      head.rotation.set(
        0.08 + (thinking ? -0.16 : 0) + (speech ? Math.sin(t * 9) * 0.065 : 0),
        -0.14 + aim * 0.46 + 0.1 * Math.sin(t),
        thinking ? -0.16 : 0.045 * Math.sin(t * 1.4),
      );
      aerial.rotation.z = Math.sin(t * (thinking ? 12 : 3)) * (thinking ? 0.26 : 0.06);
      const color = thinking ? 0xffc170 : mint;
      beacon.material.color.set(thinking ? color : coral);
      glow.scale.x = thinking ? 1.25 + 0.65 * Math.sin(t * 13) : 1;
      eyes.forEach((eye, i) => {
        eye.material.color.set(color);
        eye.position.x = (i ? 3 : -3) + aim * 0.68;
        eye.scale.y = thinking ? 0.42 : !still && t % 4.4 < 0.14 ? 0.12 : 1;
      });
      mouth.forEach((p, i) => {
        p.position.y = -1.74 + (!speech && !thinking && Math.abs(i - 2) === 2 ? 0.43 : 0);
        p.scale.y = speech ? 1 + Math.abs(Math.sin(t * 13 + i * 1.5)) * 3 : 1;
        p.visible = !thinking || i % 2 === 0;
        p.material.color.set(thinking && Math.floor(t * 6) % 3 === i / 2 ? color : ice);
      });
      arms[0].rotation.z = 0.42 + Math.sin(t * 2) * 0.14;
      arms[1].rotation.z = -0.42 + wave * (1.74 + 0.36 * Math.sin(age * 15));
    },
  };
}
