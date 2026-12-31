import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from "three";
import { makeModel, type Interest } from "./models";
import { computer, robot } from "./deskObjects";
import { network, shards } from "./dataObjects";
import { type Exhibit } from "./techParts";
import { isLab, type Lab, type Display } from "./labState";
import { spots } from "./courtLayout";

import { basket, racket, courtGames } from "./courtGames";

export function courtScene(canvas: HTMLCanvasElement, report: (status: string) => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-21, 21, 14, -14, 0.1, 120);
  camera.position.z = 60;
  const sun = new DirectionalLight(0xffedc7, 2.1);
  sun.position.set(-5, 8, 6);
  scene.add(sun, new AmbientLight(0xe2f1ff, 1.8));
  const rim = new DirectionalLight(0x71ccff, 1.7);
  rim.position.set(3, 3, -5);
  scene.add(rim);
  const games = courtGames(report);
  scene.add(games.group);
  const factories = {
    Languages: computer,
    Network: network,
    Database: shards,
    "AI & Machine Learning": robot,
  };
  const exhibits = new Map<Lab, Exhibit>();
  let active: Exhibit | undefined;
  let start = 0;
  renderer.setSize(840, 560, false);
  const models = new Map<Interest, Group>();
  const workspace = new Group();
  scene.add(workspace);
  const plank = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    workspace.add(mesh);
  };
  // Bench top, rails and legs sit just behind the loose court equipment.
  plank(-6, -1.4, 0, 26, 1.2, 3, 0x834c48);
  plank(-6, -0.55, 0, 26.5, 0.55, 3, 0xe9a76d);
  plank(-6, 0.02, -4, 25.8, 0.62, 2, 0xad7055);
  for (const x of [-17, 5]) {
    plank(x, -6, -2, 1, 8, 1, 0x263e59);
    plank(x + 0.48, -6, -2, 0.2, 8, 1, 0x59809c);
    plank(x, -10, -2, 2.5, 0.6, 2, 0x1a2c43);
  }
  plank(-6, -7, -4, 22, 0.6, 1, 0x243b56);
  const hoop = basket().group;
  hoop.position.set(6, 0.7, -7);
  hoop.scale.setScalar(0.83);
  workspace.add(hoop);
  const bat = racket();
  bat.position.set(-6, -8, 0);
  bat.rotation.z = -0.45;
  bat.scale.setScalar(0.75);
  workspace.add(bat);
  const props = (Object.keys(spots) as Interest[]).map((name) => {
    const [x, y, size] = spots[name];
    const obj = makeModel(name).model;
    obj.position.set(x, y, y < 0 ? 10 : 4);
    obj.rotation.set(
      0.22,
      name === "Languages" ? 0.36 : -0.36,
      name === "DDIA" ? 0.16 : name === "Badminton" ? -0.87 : 0,
    );
    obj.scale.setScalar(size);
    workspace.add(obj);
    const shadow = new Mesh(
      new RingGeometry(0, 1, 24),
      new MeshBasicMaterial({ color: 0x041329, transparent: true, opacity: 0.36, depthWrite: false }),
    );
    shadow.scale.set(size * 8, 0.54, 1);
    shadow.position.set(x, y < 0 ? -11.5 : -0.35, y < 0 ? 1 : 2);
    if (name !== "Network") workspace.add(shadow);
    return { name, obj, x, y, size, lift: 0 };
  });
  let hover: Interest | null = null;
  let model: Group;
  let time = 0,
    frame = 0,
    last = 0,
    visible = false,
    rotation = -0.45,
    target = -0.45,
    spin = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function select(next: Interest | null) {
    if (model) model.visible = false;
    workspace.visible = !next;
    if (active) active.group.visible = false;
    active = undefined;
    hover = null;
    games.reset(next);
    if (!next) {
      draw(0);
      return;
    }
    if (isLab(next)) {
      active = exhibits.get(next);
      if (!active) {
        active = factories[next]();
        scene.add(active.group);
        exhibits.set(next, active);
      }
      active.group.visible = true;
      target = rotation = 0;
      start = performance.now();
      draw(0);
      return;
    }
    const name = next;
    if (!models.has(name)) {
      const item = makeModel(name).model;
      models.set(name, item);
      scene.add(item);
    }
    model = models.get(name)!;
    model.visible = true;

    spin = 0;
    rotation = reduced.matches ? -0.36 : -1.14;
    target = -0.36;
    draw(0);
  }

  function act() {
    if (workspace.visible) return;
    if (games.group.visible) games.act();
    else start = performance.now();
    schedule();
  }
  function draw(dt: number) {
    time += dt;
    const ease = 1 - Math.exp(-dt * 6);
    rotation += (target - rotation) * ease;
    if (reduced.matches) {
      rotation = target;
      spin = 0;
    } else spin *= Math.exp(-dt * 3);

    if (workspace.visible) {
      for (const item of props) {
        const { obj, name, y, size } = item;
        const lift = hover === name ? 1 : 0;
        item.lift += (lift - item.lift) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 12));
        const float = name === "Network" && !reduced.matches ? Math.sin(time * 1.5) * 0.5 : 0;
        obj.position.y = y + item.lift * 0.85 + float;
        obj.scale.setScalar(size * (1 + 0.13 * item.lift));
        obj.rotation.y = (name === "Languages" ? 0.36 : -0.36) + item.lift * 0.5 + float * 0.5;
      }
      bat.position.y = -8 + (hover === "Badminton" ? 0.6 : 0);
    } else if (games.group.visible) {
      games.draw(model, dt);
    } else if (active) {
      active.draw(
        reduced.matches ? 100 : (performance.now() - start) / 1000,
        reduced.matches ? 0 : time,
        rotation,
        reduced.matches,
      );
    }
    renderer.render(scene, camera);
  }
  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(loop);
  }
  function loop(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (now - last < (active && spin < 0.01 ? 55 : 32)) return schedule();
    const wasPlaying = games.active;
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
    if (games.active || (!reduced.matches && (active || workspace.visible))) schedule();
    else if (wasPlaying) draw(0);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  select(null);
  return {
    select(next: Interest | null) {
      select(next);
      schedule();
    },
    hover(next: Interest | null) {
      hover = next;
      schedule();
    },
    update(event: Display) {
      if (active) {
        active.update(event);
        start = performance.now();
        active.draw(0, 0, rotation, false);
        schedule();
      }
    },
    act,
    drag: games.begin,
    move(x: number, y: number) {
      games.move(x, y);
      schedule();
    },
    release(cancel = false) {
      games.release(cancel);
      schedule();
    },
    adjust(step: number) {
      games.adjust(step);
      schedule();
    },
    aim(x: number) {
      target = x;
      if (!reduced.matches) schedule();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", schedule);
      scene.traverse((obj) => {
        if (obj instanceof InstancedMesh) obj.dispose();
        if (obj instanceof Mesh || obj instanceof LineSegments) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
