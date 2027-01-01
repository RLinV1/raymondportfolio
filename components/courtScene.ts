import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Material,
  Vector3,
  OrthographicCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from "three";
import { makeModel, type Interest } from "./models";
import { computer, robot } from "./deskObjects";
import { network, shards } from "./dataObjects";
import { ease, type Exhibit } from "./techParts";
import { infer, isLab, phonePad, phoneQuery, type Display } from "./labState";
import { samples } from "./digits.json";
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
  const play = new Group();
  scene.add(play);
  play.add(games.group);
  const factories = {
    Languages: computer,
    Network: network,
    Database: shards,
    "AI & Machine Learning": robot,
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia(phoneQuery);
  renderer.setSize(840, 560, false);
  // The focused camera sees exactly 42 by 28 local units at the end of the move.
  const zooms: Record<Interest, number> = {
    "AI & Machine Learning": 3.65,
    Network: 4.5,
    Languages: 4.05,
    Database: 4.2,
    DDIA: 3.05,
    Basketball: 2.4,
    Badminton: 2.65,
  };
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

  // Fade the surroundings while the camera approaches. Keep the selected mesh opaque.
  function fadeGroup(root: Group) {
    const materials = new Map<Material, { opacity: number; transparent: boolean }>();
    root.traverse((child) => {
      if (child instanceof Mesh || child instanceof LineSegments) {
        const m = child.material;
        materials.set(m, { opacity: m.opacity, transparent: m.transparent });
      }
    });
    let previous = 1;
    return (opacity: number) => {
      if (opacity === previous) return;
      previous = opacity;
      root.visible = opacity > 0;
      if (!root.visible) return;
      for (const [material, base] of materials) {
        material.opacity = base.opacity * opacity;
        material.transparent = base.transparent || opacity < 1;
      }
    };
  }
  const fadeBench = fadeGroup(workspace);
  const props = (Object.keys(spots) as Interest[]).map((name) => {
    const [x, y, size] = spots[name];
    const exhibit: Exhibit | undefined = isLab(name) ? factories[name]() : undefined;
    const obj = exhibit?.group ?? makeModel(name).model;
    const pivot = new Group();
    scene.add(pivot);
    pivot.add(obj);
    const zoom = zooms[name];
    const z = y < 0 ? 10 : 4;
    pivot.position.set(x, y, z);
    pivot.scale.setScalar(1 / zoom);
    if (exhibit) {
      if (name === "Network") {
        const { hidden, digit, output } = infer(samples[3]);
        exhibit.update({ name, hidden, digit, pixels: samples[3], scores: output });
      }
      if (name === "Database") exhibit.update({ name, record: 0, size: 3, moving: false });
      exhibit.draw(100, 0, 0, true, 0);
    }
    const shade = new Mesh(
      new RingGeometry(0, 1, 24),
      new MeshBasicMaterial({ color: 0x041329, transparent: true, opacity: 0.36, depthWrite: false }),
    );
    shade.scale.set(size * 8, 0.54, 1);
    shade.position.set(x, y < 0 ? -11.5 : -0.35, y < 0 ? 1 : 2);
    if (name !== "Network") workspace.add(shade);
    return { name, obj, pivot, x, y, z, size, zoom, exhibit, lift: 0, fade: fadeGroup(pivot) };
  });
  const fadePlay = fadeGroup(play);
  let focus: (typeof props)[number] | undefined;
  let hover: Interest | null = null;
  let progress = 0,
    entering = false,
    previousTick = 0,
    settled: (() => void) | undefined;
  let time = 0,
    frame = 0,
    last = 0,
    visible = false,
    rotation = 0,
    target = 0,
    start = 0;
  const anchor = new Vector3();
  const resting = new Vector3();
  const duration = 720;
  const moving = () => (entering ? progress < 1 : progress > 0);

  function resizeScene() {
    const stacked = phone.matches && entering && focus?.name === "Network";
    const w = stacked ? 630 : 840;
    const h = stacked ? phonePad.height * 15 : 560;
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    schedule();
  }

  function select(next: Interest | null, done: () => void, point?: [number, number]) {
    hover = null;
    settled = done;
    entering = !!next;
    previousTick = performance.now();
    if (next) {
      focus = props.find((p) => p.name === next)!;
      const { x, y, z, zoom } = focus;
      anchor.set(point?.[0] ?? x, point?.[1] ?? y, z);
      play.position.copy(anchor);
      play.scale.setScalar(1 / zoom);
      games.reset(next);
      rotation = target = 0;
      start = previousTick;
    }
    if (!focus || reduced.matches) progress = entering ? 1 : 0;
    resizeScene();
    draw(0);
    schedule();
  }

  function act() {
    if (!focus || moving()) return;
    if (games.group.visible) games.act();
    else start = performance.now();
    schedule();
  }

  function draw(dt: number) {
    const now = performance.now();
    if (moving()) {
      const step = (now - previousTick) / (entering ? duration : duration * 0.82);
      progress = reduced.matches
        ? entering
          ? 1
          : 0
        : Math.min(1, Math.max(0, progress + (entering ? step : -step)));
      previousTick = now;
    }
    const f = ease(progress);
    const zoom = (focus?.zoom ?? 1) ** f;
    // Compensate for magnification so even edge objects track directly to screen center.
    camera.zoom = zoom;
    const stacked = phone.matches && focus?.name === "Network" ? f : 0;
    camera.top = 14 + (phonePad.height / 2 - 14) * stacked;
    camera.bottom = -camera.top;
    camera.position.x = anchor.x * (1 - (1 - f) / zoom);
    camera.position.y = anchor.y * (1 - (1 - f) / zoom);
    camera.updateProjectionMatrix();
    time += dt;
    rotation += (target - rotation) * (1 - Math.exp(-dt * 6));
    const surround = 1 - ease((progress - 0.18) / 0.66);
    fadeBench(surround);
    fadePlay(ease((progress - 0.34) / 0.56));
    if (games.group.visible && focus) games.draw(focus.obj, progress === 1 ? dt : 0);
    for (const item of props) {
      const { name, x, y, z, size, pivot, obj, exhibit } = item;
      const selected = item === focus;
      const amount = selected ? f : 0;
      item.fade(selected ? 1 : surround);
      if (!pivot.visible) continue;
      item.lift += ((hover === name ? 1 : 0) - item.lift) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 9));
      const float = name === "Network" && !reduced.matches ? Math.sin(time * 1.5) * 0.38 : 0;
      const lift = (1 - amount) * item.lift;
      pivot.position.set(x, y + lift * 0.7 + float * (1 - amount), z);
      pivot.scale.setScalar((1 + lift * 0.12) / item.zoom);
      if (exhibit) {
        pivot.rotation.y = (name === "Languages" ? 0.45 : -0.26) * (1 - amount) + lift * 0.32;
        if (selected || name === "AI & Machine Learning") {
          const age = !selected ? 100 : progress === 1 || !entering ? (now - start) / 1000 : 0;
          exhibit.draw(
            reduced.matches ? 100 : age,
            reduced.matches ? 0 : time,
            rotation * amount,
            reduced.matches,
            amount,
          );
        }
      } else if (selected && games.group.visible) {
        // The very same ball or shuttle travels from its resting spot to the serve position.
        pivot.position.lerp(anchor, amount);
        obj.position.multiplyScalar(amount);
        obj.scale.lerp(resting.setScalar(size * item.zoom), 1 - amount);
        obj.rotation.x += (0.22 - obj.rotation.x) * (1 - amount);
        obj.rotation.y += (-0.36 - obj.rotation.y) * (1 - amount);
        obj.rotation.z += ((name === "Badminton" ? -0.87 : 0) - obj.rotation.z) * (1 - amount);
      } else {
        obj.position.set(0, 0, 0);
        obj.scale.setScalar(size * item.zoom);
        obj.rotation.set(
          0.22 * (1 - amount),
          (-0.36 + lift * 0.5) * (1 - amount),
          (name === "DDIA" ? 0.16 : name === "Badminton" ? -0.87 : 0) * (1 - amount),
        );
      }
    }
    bat.position.y = -8 + (hover === "Badminton" ? 0.6 : 0);
    renderer.render(scene, camera);
    if (!moving() && settled) {
      if (!entering) {
        if (focus?.name === "Database") focus.exhibit?.draw(100, 0, 0, true, 0);
        focus = undefined;
        games.reset(null);
      } else start = now;
      const done = settled;
      settled = undefined;
      done();
    }
  }

  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(loop);
  }
  function loop(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!moving() && now - last < (focus?.exhibit ? 50 : 32)) return schedule();
    const playing = games.active;
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
    if (moving() || games.active || (!reduced.matches && (!focus || focus.exhibit))) schedule();
    else if (playing) draw(0);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  phone.addEventListener("change", resizeScene);
  games.reset(null);
  draw(0);
  return {
    select,
    hover(next: Interest | null) {
      hover = next;
      schedule();
    },
    update(event: Display) {
      if (focus?.exhibit && event.name === focus.name) {
        focus.exhibit.update(event);
        start = performance.now();
        focus.exhibit.draw(0, 0, rotation, reduced.matches, ease(progress));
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
      phone.removeEventListener("change", resizeScene);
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
