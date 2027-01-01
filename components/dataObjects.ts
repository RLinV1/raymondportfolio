import {
  Group,
  Mesh,
  TorusGeometry,
  MeshBasicMaterial,
  MeshLambertMaterial,
  CylinderGeometry,
  Vector3,
  LineSegments,
  LineBasicMaterial,
  BufferGeometry,
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  Color,
} from "three";
import { box, screen, navy, steel, ice, mint, coral, ease, type Exhibit } from "./techParts";
import { slots, tokens, owner, pad, phonePad, phoneQuery, count, movingTokens } from "./labState";

export function shards(): Exhibit {
  const group = new Group(),
    colors = [mint, 0xa099ff, 0xffac67, 0xff8294];
  function pos(i: number, r = 13) {
    const a = (i * Math.PI * 2) / count;
    return new Vector3(Math.sin(a) * r, Math.cos(a) * r * 0.55 - 1, -Math.cos(a) * r * 0.72);
  }
  const ring = new Mesh(new TorusGeometry(13, 0.17, 8, 80), new MeshBasicMaterial({ color: ice }));
  ring.rotation.x = -Math.acos(0.55);
  ring.position.y = -1;
  group.add(ring);
  const towers = slots.map((s, i) => {
    const tower = new Group();
    group.add(tower);
    tower.position.copy(pos(s, 17));
    tower.position.y += i === 0 ? 0 : 1;
    for (let j = 0; j < 3; j++) {
      const disk = new Mesh(
        new CylinderGeometry(2.95, 2.95, 1.63, 24),
        new MeshLambertMaterial({ color: j === 1 ? colors[i] : steel }),
      );
      disk.position.y = (j - 1) * 1.86;
      tower.add(disk);
      box(tower, mint, -1.35, disk.position.y, 2.66, 0.52, 0.37, 0.28, true);
    }
    const label = screen(tower, 4.8, 1.8, 0, 0, 3, 240);
    tower.rotation.x = 0.28;
    return { tower, label };
  });
  const records = tokens.map((t) => {
    const cube = box(group, ice, 0, 0, 0, 0.89, 0.89, 0.89, true);
    cube.position.copy(pos(t));
    return cube;
  });
  const balls = movingTokens.map(() => box(group, 0xffdf7c, 0, 0, 0, 1, 1, 1, true));
  let size = 3,
    key = 0,
    moving = false;
  return {
    group,
    update(s) {
      if (s.name !== "Database") return;
      size = s.size;
      key = s.record;
      moving = s.moving;
      towers.forEach(({ label: { ctx, texture } }, i) => {
        ctx.fillStyle = "#112641";
        ctx.fillRect(0, 0, 240, 90);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 62px monospace";
        ctx.textAlign = "center";
        ctx.fillText("ABCD"[i] + "·" + tokens.filter((t) => owner(t, size) === i).length, 120, 67);
        texture.needsUpdate = true;
      });
    },
    draw(age, time, aim, still, focus) {
      const spread = ease((focus - 0.06) / 0.89);
      ring.scale.setScalar(spread);
      ring.visible = spread > 0;
      towers.forEach(({ tower }, i) => {
        tower.position.copy(pos(slots[i], 17)).multiplyScalar(spread);
        if (i) tower.position.y += spread;
        tower.scale.setScalar(i ? spread : 2.55 - 1.55 * spread);
        tower.visible = !i || spread > 0;
        towers[i].label.face.visible = focus > 0.4;
      });
      group.rotation.y = aim * 0.19 + (still ? 0 : 0.065 * Math.sin(time));
      const p = ease(age / 0.7);
      towers[3].tower.scale.setScalar(spread * (moving ? (size === 4 ? p : 1 - p) : size === 4 ? 1 : 0));
      records.forEach((c, i) => {
        c.visible = spread > 0;
        c.position.copy(pos(tokens[i])).multiplyScalar(spread);
        c.material.color.set(!moving && i === key ? 0xffffff : colors[owner(tokens[i], size)]);
        c.rotation.set(0.5, time * 0.8 + i, 0.5);
        c.scale.setScalar(spread * (!moving && i === key ? 1.55 : 1));
      });
      balls.forEach((b, i) => {
        const progress = moving ? (age - i * 0.17) / 1.18 : (age % 2) / 2;
        b.visible = focus === 1 && !still && (moving ? progress >= 0 && progress < 1 : i === 0);
        const start = moving ? (size === 4 ? 24 : 20) : tokens[key];
        const end = moving ? (size === 4 ? 20 : 24) : slots[owner(start, size)] || 24;
        const u = ease(progress);
        b.position.copy(pos(start + (end - start) * u, moving ? 17 : 13 + 4 * u));
        b.position.y += Math.sin(Math.PI * u) * 3;
        b.rotation.set(time * 3, time * 4, 0);
      });
    },
  };
}

export function network(): Exhibit {
  const group = new Group();
  const board = new Group();
  group.add(board);
  const phone = matchMedia(phoneQuery);
  // Keep the bezel parallel to the grid so it never cuts through the cell gaps.
  box(board, steel, 0, 0, -1.5, 13.6, 13.6, 2.4);
  box(board, navy, 0, 0, 0, 12.8, 12.8, 0.45);
  const pixels = new InstancedMesh(new BoxGeometry(1.34, 1.34, 0.65), new MeshBasicMaterial(), 64);
  board.add(pixels);
  const matrix = new Matrix4();
  const units = Array.from({ length: 16 }, (_, i) => box(group, steel, 0, 0, 0, 1.3, 1.3, 1.3));
  const outputs = Array.from({ length: 10 }, (_, i) => {
    const y = 10.8 - i * 2.4;
    const cube = box(group, steel, 12, y, 0, 2, 2, 2);
    const label = screen(group, 5.8, 1.94, 16.5, y, 1, 240);
    return { cube, label };
  });
  const rays = new LineSegments(
    new BufferGeometry(),
    new LineBasicMaterial({ color: 0x9bdafc, transparent: true, opacity: 0.24 }),
  );
  group.add(rays);
  const sparks = units.map(() => box(group, 0xffcb75, 0, 0, 0, 0.65, 0.65, 0.65, true));
  let levels: number[] = [],
    values: number[] = [],
    winner = -1;
  return {
    group,
    update(s) {
      if (s.name !== "Network") return;
      levels = s.hidden.map((v) => v / Math.max(1, ...s.hidden));
      values = s.pixels;
      winner = s.digit;
      outputs.forEach(({ cube, label: { ctx, texture } }, i) => {
        const active = i === winner;
        cube.material.color.set(active ? 0xffb65b : steel);
        ctx.fillStyle = active ? "#ffca81" : "#122843";
        ctx.fillRect(0, 0, 240, 90);
        ctx.fillStyle = active ? "#122843" : "white";
        ctx.font = "bold 59px monospace";
        ctx.fillText(i + " " + (winner >= 0 ? Math.round(s.scores[i] * 100) + "%" : "·"), 9, 60);
        texture.needsUpdate = true;
      });
    },
    draw(age, time, aim, still, focus) {
      // Reflow the same meshes during the zoom, keeping the input square on phones.
      const stack = phone.matches ? focus : 0;
      const mix = (wide: number, narrow: number) => wide + (narrow - wide) * stack;
      board.position.set(mix(pad.x, phonePad.x), mix(pad.y, phonePad.y), 0);
      const size = mix(1, phonePad.side / pad.side);
      board.scale.set(size, size, 1);
      outputs.forEach(({ cube, label }, i) => {
        const x = ((i % 5) - 2) * 8.4;
        const y = mix(10.8 - i * 2.4, i < 5 ? -21.2 : -24.8);
        cube.position.set(mix(12, x - 3), y, 0);
        label.face.position.set(mix(16.5, x + 1), y, 1);
        label.face.scale.y = mix(1, 1.25);
      });
      for (let i = 0; i < 64; i++) {
        const v = values[i] || 0;
        pixels.setMatrixAt(
          i,
          matrix.makeTranslation(((i % 8) - 3.5) * 1.5, (3.5 - Math.floor(i / 8)) * 1.5, 0.56 + v * 0.58),
        );
        pixels.setColorAt(i, new Color(0x294565).lerp(new Color(mint), v));
      }
      pixels.instanceMatrix.needsUpdate = true;
      pixels.instanceColor!.needsUpdate = true;
      const points: Vector3[] = [];
      units.forEach((u, i) => {
        const side = i % 2 ? 1 : -1;
        const v = levels[i] || 0;
        const a = 0.5 + aim * 0.65 + Math.sin(time * 0.9) * 0.3;
        u.position.set(
          mix(2 + side * 3.6 * Math.cos(a), (Math.floor(i / 2) - 3.5) * 4.5 + side * 0.4),
          mix((3.5 - Math.floor(i / 2)) * 2.95 + side * 0.52, -14 + side * 2.3),
          side * 4 * Math.sin(a),
        );
        u.rotation.set(0.42, a, 0.1);
        const glow = ease((age - 0.4) * 4) * v;
        u.material.color.set(steel).lerp(new Color(mint), glow);
        u.scale.setScalar(0.87 + glow * 0.65);
        const row = (3.5 - (i % 8)) * 1.5;
        const from = new Vector3(mix(-7, row * size), mix(row, -8), 0);
        points.push(from, u.position);
        outputs.forEach(({ cube }) => points.push(u.position, cube.position));
        const b = sparks[i],
          t = age - i * 0.009;
        b.visible = !still && winner >= 0 && v > 0.05 && t >= 0 && t < 1.08;
        if (t < 0.5) b.position.lerpVectors(from, u.position, t * 2);
        else if (winner >= 0)
          b.position.lerpVectors(u.position, outputs[winner].cube.position, (t - 0.5) / 0.58);
      });
      if (!rays.geometry.attributes.position) rays.geometry.setFromPoints(points);
      else {
        const attr = rays.geometry.attributes.position;
        points.forEach((p, i) => attr.setXYZ(i, p.x, p.y, p.z));
        attr.needsUpdate = true;
      }
    },
  };
}
