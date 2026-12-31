import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  RingGeometry,
  Scene,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { makeModel, type Interest } from "./models";
import { spots } from "./courtLayout";

function sticks(segments: number[][], color: number) {
  const points = segments.flatMap(([x, y, z, a, b, c]) => [new Vector3(x, y, z), new Vector3(a, b, c)]);
  return new LineSegments(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color }));
}

function sportsGear(basketball: boolean) {
  const group = new Group();
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => {
    const piece = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color }));
    piece.position.set(x, y, z);
    group.add(piece);
  };
  const lines: number[][] = [];
  if (basketball) {
    box(16, -2.6, -4, 0.7, 20, 0.7, 0x658cba);
    box(16, -12.6, -4, 4.2, 0.52, 2, 0x3f5b7d);
    box(11, 6, -3.4, 12, 7, 0.5, 0xa5c7e1);
    box(11, 6, -3, 11.3, 6.3, 0.5, 0x355476);
    for (const x of [8.4, 13.6]) box(x, 5, -2.6, 0.25, 3.5, 0.2, 0xe1efff);
    for (const y of [3.25, 6.75]) box(11, y, -2.6, 5.45, 0.25, 0.2, 0xe1efff);
    const hoop = new Mesh(new TorusGeometry(3.3, 0.23, 8, 36), new MeshBasicMaterial({ color: 0xff6747 }));
    hoop.position.set(11, 3, 0);
    hoop.rotation.x = 1.34;
    group.add(hoop);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      for (const side of [-1, 1]) {
        const b = a + side * 0.82;
        lines.push([
          11 + 3.3 * Math.cos(a),
          3 + 0.75 * Math.sin(a),
          3.2 * Math.sin(a),
          11 + 2.1 * Math.cos(b),
          -1.2 + 0.45 * Math.sin(b),
          2.1 * Math.sin(b),
        ]);
      }
    }
  } else {
    const rim = new Mesh(new TorusGeometry(5, 0.32, 8, 32), new MeshBasicMaterial({ color: 0x68dce1 }));
    rim.scale.y = 0.46;
    group.add(rim);
    for (let i = -4; i <= 4; i++) {
      const r = Math.sqrt(25 - i * i);
      lines.push([i, -r * 0.46, 0, i, r * 0.46, 0], [-r, i * 0.46, 0, r, i * 0.46, 0]);
    }
    box(8.4, 0, 0, 7, 0.45, 0.45, 0xe4f5ff);
    box(13, 0, 0, 5, 1, 1, 0xed8a53);
  }
  group.add(sticks(lines, 0xe7efff));
  return group;
}

export function courtScene(canvas: HTMLCanvasElement, report: (status: string) => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setSize(840, 560, false);
  const scene = new Scene();
  const camera = new OrthographicCamera(-21, 21, 14, -14, 0.1, 120);
  camera.position.z = 60;
  const sun = new DirectionalLight(0xffedc7, 2.1);
  sun.position.set(-5, 8, 6);
  scene.add(sun, new AmbientLight(0xe2f1ff, 1.8));
  const rim = new DirectionalLight(0x71ccff, 1.7);
  rim.position.set(3, 3, -5);
  scene.add(rim);
  const hoop = sportsGear(true),
    racket = sportsGear(false);
  scene.add(hoop, racket);
  const ring = new Mesh(
    new RingGeometry(8.7, 8.85, 64),
    new MeshBasicMaterial({ color: 0xa7eaff, transparent: true, opacity: 0.65 }),
  );
  ring.rotation.x = -1.32;
  ring.position.y = -9.5;
  scene.add(ring);
  const orbit = new Group();
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const dot = new Mesh(
      new BoxGeometry(0.38, 0.38, 0.38),
      new MeshBasicMaterial({ color: new Color(i % 3 === 0 ? 0xffbe77 : 0xb6edff) }),
    );
    dot.position.set(12 * Math.cos(angle), 2.3 * Math.sin(angle), 12 * Math.sin(angle));
    orbit.add(dot);
  }
  orbit.rotation.z = 0.3;
  scene.add(orbit);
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
  const basket = sportsGear(true);
  basket.position.set(6, 0.7, -7);
  basket.scale.setScalar(0.83);
  workspace.add(basket);
  const bat = sportsGear(false);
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
  let flight = -1,
    miss = 0,
    score = 0,
    attempts = 0,
    hit = false;
  let origin = -11,
    buffered = false,
    cue = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function select(next: Interest | null) {
    if (model) model.visible = false;
    workspace.visible = !next;
    hover = null;
    report("");
    flight = -1;
    if (!next) {
      hoop.visible = racket.visible = orbit.visible = ring.visible = false;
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
    hoop.visible = name === "Basketball";
    racket.visible = name === "Badminton";
    orbit.visible = ring.visible = !hoop.visible && !racket.visible;
    flight = -1;
    score = attempts = 0;
    spin = 0;
    origin = -11;
    buffered = cue = false;
    rotation = reduced.matches ? -0.36 : -1.14;
    target = -0.36;
    report("");
    draw(0);
  }

  function act(power: number) {
    if (workspace.visible) return;
    if (hoop.visible) {
      if (flight >= 0) return;
      attempts++;
      miss = (power - 70) * 0.25 + (origin + 11);
      hit = Math.abs(miss) < 1.45;
      flight = 0;
      report("In flight…");
    } else if (racket.visible) {
      if (flight >= 0 && flight < 0.76) {
        report("Wait until the shuttle drops");
        return;
      }
      if (flight >= 0 && flight < 1) {
        buffered = true;
        report("Return ready");
        return;
      }
      score++;
      flight = 0;
      cue = false;
      report("Rally · " + score);
    } else {
      spin += Math.PI * 2;
    }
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
    orbit.rotation.y = time * 0.36;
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
    } else if (hoop.visible) {
      model.scale.setScalar(0.26);
      if (flight >= 0) flight += dt * 0.91;
      const t = Math.max(0, flight);
      const x = origin + (11 - origin + miss) * t;
      // Rim and backboard rebounds keep misses out of the net.
      const rebound = t > 1 && !hit && Math.abs(miss) < 5.2;
      const extra = Math.max(t - 1, 0);
      model.position.set(
        rebound ? 11 + miss + Math.sign(miss) * extra * 13 : t > 1 && hit ? 11 + miss + extra * 3 : x,
        rebound ? 3 + extra * 12 - extra * 66 * extra : -6 + 9 * t + 27 * t * (1 - t),
        t < 0.86 ? 4 : 0,
      );
      model.rotation.set(0.3, 0.55, -t * 7);
      if (flight > 1.48) {
        if (hit) {
          score++;
          origin = [-11, -14, -8, -12, -16][score % 5];
        }
        report((hit ? "Swish!" : miss < 0 ? "Short" : "Too strong") + " · " + score + " / " + attempts);
        flight = -1;
      }
    } else if (racket.visible) {
      model.scale.setScalar(0.34);
      if (flight >= 0) flight += dt * Math.min(0.9, 0.63 + score * 0.02);
      if (flight >= 0.76 && !cue) {
        cue = true;
        report("Hit now!");
      }
      if (flight >= 1 && buffered) {
        score++;
        flight = 0;
        cue = buffered = false;
        report("Rally · " + score);
      }
      const t = Math.max(0, flight);
      const x = 4 * Math.sin(t * Math.PI * 2);
      model.position.set(x, -5 + 58 * t * (1 - t), 0);
      model.rotation.set(
        0.1,
        2 * t,
        t < 0.45 && flight >= 0 ? 2.8 - 1.4 * t : Math.max(0, 2.2 - 4 * (t - 0.45)),
      );
      if (flight < 0) model.rotation.z = -0.14;
      racket.position.set(x, -9 + Math.max(0, 1 - 7 * t), 0);
      racket.rotation.z = -0.08 + Math.max(0, 0.15 - t);
      if (flight > 1.09) {
        report("Rally ended · " + score + (score === 1 ? " hit" : " hits"));
        flight = -1;
        score = 0;
        cue = false;
      }
    } else {
      model.position.set(0, reduced.matches ? 0 : Math.sin(time * 1.4) * 0.55, 0);
      model.rotation.set(0.21, rotation + spin + (reduced.matches ? 0 : Math.sin(time * 0.6) * 0.18), 0);
    }
    renderer.render(scene, camera);
  }
  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(loop);
  }
  function loop(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (now - last < 32) return schedule();
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
    if (flight >= 0 || (!reduced.matches && (orbit.visible || workspace.visible))) schedule();
    else if (hoop.visible || racket.visible) draw(0);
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
    act,
    aim(x: number) {
      target = x * 1.1 - 0.3;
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
