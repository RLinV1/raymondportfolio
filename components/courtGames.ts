import {
  BoxGeometry,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  TorusGeometry,
  Vector3,
} from "three";

function sticks(segments: number[][], color: number) {
  const points = segments.flatMap(([x, y, z, a, b, c]) => [new Vector3(x, y, z), new Vector3(a, b, c)]);
  return new LineSegments(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color }));
}

function block(
  parent: Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  const piece = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color }));
  piece.position.set(x, y, z);
  parent.add(piece);
}

export function basket() {
  const group = new Group();
  const box = block.bind(null, group);
  box(16, -2.6, -4, 0.9, 20, 0.7, 0x304d74);
  box(15.6, -2.6, -3.6, 0.24, 20, 0.15, 0x7da7c8);
  box(16, -12.6, -4, 4.2, 0.52, 2, 0x3f5b7d);
  box(11, 6.15, -3.5, 12.4, 7.65, 0.6, 0x243c5d);
  box(11, 6.15, -3, 12, 7.25, 0.4, 0xc0dcef);
  box(11, 6.15, -2.7, 11.3, 6.55, 0.2, 0x476988);
  for (const x of [8.4, 13.6]) box(x, 5, -2.45, 0.25, 3.5, 0.2, 0xe1efff);
  for (const y of [3.25, 6.75]) box(11, y, -2.45, 5.45, 0.25, 0.2, 0xe1efff);
  const hoop = new Mesh(new TorusGeometry(3.3, 0.26, 8, 48), new MeshBasicMaterial({ color: 0xff5934 }));
  hoop.position.set(11, 3, 0);
  hoop.rotation.x = 1.34;
  const net = new Group();
  net.position.copy(hoop.position);
  const lines: number[][] = [];
  for (let tier = 0; tier < 4; tier++) {
    for (let i = 0; i < 12; i++) {
      const a = ((i + tier * 0.5) * Math.PI) / 6;
      const r = 3.3 - 0.32 * tier;
      for (const side of [-1, 1]) {
        const b = a + (side * Math.PI) / 12;
        lines.push([
          r * Math.cos(a),
          -tier - r * 0.23 * Math.sin(a),
          r * Math.sin(a),
          (r - 0.32) * Math.cos(b),
          -tier - 1 - (r - 0.32) * 0.23 * Math.sin(b),
          (r - 0.32) * Math.sin(b),
        ]);
      }
    }
  }
  net.add(sticks(lines, 0xf3f9ff));
  group.add(net, hoop);
  return { group, net };
}

export function racket(color = 0x68dce1) {
  const group = new Group();
  const rim = new Mesh(new TorusGeometry(5, 0.35, 8, 32), new MeshBasicMaterial({ color }));
  rim.scale.y = 0.56;
  const lines: number[][] = [];
  for (let i = -4; i <= 4; i++) {
    const r = Math.sqrt(25 - i * i);
    lines.push([i, -r * 0.56, 0, i, r * 0.56, 0], [-r, i * 0.56, 0, r, i * 0.56, 0]);
  }
  block(group, 8.4, 0, 0, 7, 0.48, 0.45, 0xe4f5ff);
  block(group, 13, 0, 0, 5, 1, 1, color);
  group.add(rim, sticks(lines, 0xf4faff));
  return group;
}

function ellipse(inner: number, outer: number, color: number) {
  return new Mesh(new RingGeometry(inner, outer, 48), new MeshBasicMaterial({ color }));
}

export function courtGames(report: (text: string) => void) {
  const { group: hoops, net } = basket();
  const match = new Group();
  const group = new Group();
  const shadow = ellipse(0, 1, 0x182d4a);
  const floor = new Group();
  block(floor, 0, -11.4, -8, 41, 4.8, 0.2, 0x305879);
  block(floor, 0, -13.7, -7, 41, 0.45, 0.2, 0x152944);
  block(floor, 0, -9.1, -7, 41, 0.18, 0.2, 0x8fbfdb);
  block(floor, 0, -13.36, -7, 41, 0.14, 0.2, 0x8fbfdb);
  const circle = ellipse(5.8, 6, 0x90bad6);
  circle.scale.y = 0.3;
  circle.position.set(0, -11.2, -7);
  floor.add(circle);
  group.add(floor, shadow, hoops, match);
  const guide = new Group();
  const ballHint = ellipse(2.36, 2.48, 0xffe2ac);
  const target = ellipse(0.54, 0.75, 0xffecad);
  const dots = Array.from({ length: 19 }, () => {
    const dot = ellipse(0, 0.16, 0xfff4cf);
    guide.add(dot);
    return dot;
  });
  guide.add(target);
  hoops.add(guide, ballHint);

  const player = racket(),
    cpu = racket(0xff9561);
  const mesh: number[][] = [];
  for (let i = 0; i <= 8; i++)
    mesh.push([-1.6 + i * 0.4, -10.1 - i * 0.25, 0, -1.6 + i * 0.4, -0.2 - i * 0.25, 0]);
  for (let i = 0; i <= 16; i++) mesh.push([-1.6, -0.2 - 0.62 * i, 0, 1.6, -2.2 - 0.62 * i, 0]);
  for (const side of [-1, 1]) {
    block(match, side * 1.6, -6.1 - side, 0, 0.28, 10.6, 0.4, 0x335171);
    block(match, side * 1.6, -11.1 - side, 0, 1.35, 0.4, 0.5, 0x9abbda);
  }
  const tape = new Group();
  block(tape, 0, 0, 0, 3.9, 0.36, 0.4, 0xffffff);
  tape.rotation.z = -0.56;
  tape.position.y = -1.2;
  const cue = ellipse(3.1, 3.35, 0xb5ffc3);
  cue.position.set(-11, -5, -2);
  match.add(player, cpu, tape, cue, sticks(mesh, 0xa7cee1));

  let elapsed = -1,
    points = 0,
    attempts = 0,
    origin = -11,
    dragging = false;
  let aimX = 0,
    aimY = 0,
    startX = 0,
    startY = 0;
  let incoming = false,
    returns = 0,
    cpuPoints = 0,
    swing = -1,
    wide = false,
    contact = false;

  function reset(name: string | null) {
    hoops.visible = name === "Basketball";
    match.visible = name === "Badminton";
    group.visible = hoops.visible || match.visible;
    dragging = incoming = contact = wide = cue.visible = false;
    origin = -11;
    aimX = 0;
    aimY = 3;
    elapsed = swing = -1;
    points = attempts = cpuPoints = returns = 0;
    report(
      hoops.visible ? "Drag the ball toward the hoop" : match.visible ? "You 0 · CPU 0 · Tap to serve" : "",
    );
  }
  function begin(x: number, y: number) {
    if (!hoops.visible || elapsed >= 0 || dragging || Math.hypot(x - origin, y + 6) > 4) return false;
    startX = x;
    startY = y;
    aimX = origin;
    aimY = -6;
    dragging = true;
    return true;
  }
  function move(x: number, y: number) {
    if (!dragging) return;
    aimX = Math.min(19, Math.max(origin, x - startX + origin));
    aimY = Math.min(13, Math.max(-9, y - startY - 6));
  }
  function release(cancel = false) {
    if (!dragging) return;
    dragging = false;
    if (cancel || aimX - origin < 2) return;
    elapsed = 0;
    attempts++;
    report("Shooting · " + points + " / " + attempts);
  }
  function adjust(step: number) {
    if (!hoops.visible || elapsed >= 0) return;
    if (!dragging) {
      begin(origin, -6);
      aimX = 6;
      aimY = 3;
    }
    aimX = Math.max(origin + 2, Math.min(19, aimX + step));
    report("Aim " + (aimX - 11) + " · Enter to shoot");
  }

  function shoot(ball: Group, dt: number) {
    // Preview and shot sample the same parabola. t=1 is the descending rim crossing.
    if (elapsed >= 0) elapsed += dt * 0.91;
    const landing = aimX + 0.44 * (aimY - 3);
    const offset = landing - 11;
    const made = Math.abs(offset) <= 1.55;
    const arc = 33 + 0.75 * (aimY - 3);
    const height = (t: number) => -6 + 9 * t + arc * t * (1 - t);
    const horizontal = (t: number) => origin + (landing - origin) * t;
    const windup = Math.min(0.105, (aimX - origin) * 0.006);
    guide.visible = dragging && aimX > origin + 2;
    ballHint.visible = elapsed < 0 && !dragging;
    ballHint.position.set(origin, -6, -1);
    if (guide.visible) {
      target.position.set(landing, 3, 5);
      dots.forEach((dot, i) => {
        const t = windup + ((1 - windup) * (i + 1)) / 20;
        dot.position.set(horizontal(t), height(t), 5);
      });
    }
    const t = elapsed >= 0 ? elapsed + windup : dragging ? windup : 0;
    const after = Math.max(0, t - 1);
    const rim = !made && Math.abs(offset) < 5;
    let x = horizontal(t),
      y = height(t);
    if (after > 0) {
      if (made) x = 11 + offset * Math.max(0, 1 - 4 * after);
      else if (rim) {
        x = landing + Math.sign(offset) * after * 10;
        y = 3 + after * (12 - 54 * after);
      }
    }
    net.scale.y = 1 + (made && after < 0.42 ? 0.26 * Math.sin((after * Math.PI) / 0.42) : 0);
    const floorY = -9.45;
    if (y < floorY) {
      const gravity = rim ? 54 : arc;
      const velocity = rim ? 12 : 9 - arc;
      const speed = Math.sqrt(velocity * velocity + 4 * gravity * (3 - floorY));
      const bounce = after - (velocity + speed) / (2 * gravity);
      y = floorY + Math.max(0, bounce * (speed * 0.36 - gravity * bounce));
      if (bounce > 0.44) {
        if (made) {
          points++;
          origin = [-11, -14, -8, -12, -16][points % 5];
        }
        report(
          (made ? "Swish!" : rim ? "Off the rim" : offset < 0 ? "Short" : "Too long") +
            " · " +
            points +
            " / " +
            attempts,
        );
        elapsed = -1;
      }
    }
    ball.position.set(x, y, t < 0.85 ? 4 : 0);
    ball.scale.setScalar(0.26);
    ball.rotation.set(0.3, 0.55, -t * 6);
  }

  const score = (label: string) => report("You " + points + " · CPU " + cpuPoints + " · " + label);
  function act() {
    if (hoops.visible) {
      if (!dragging) adjust(0);
      else release();
      return;
    }
    if (!match.visible) return;
    if (elapsed < 0) {
      if (Math.max(points, cpuPoints) === 3) points = cpuPoints = 0;
      elapsed = 0;
      returns = 0;
      incoming = wide = contact = false;
      score("Serve");
    } else if (incoming && elapsed >= 0.64 && elapsed <= 1.08 && !contact) {
      contact = true;
      wide = (elapsed >= 0.86 && elapsed <= 1.025) || returns >= 2;
      score(wide ? "Smash!" : "Return");
    }
    swing = 0;
  }

  function rally(shuttle: Group, dt: number) {
    if (swing >= 0) swing += dt;
    if (elapsed >= 0) elapsed += dt * Math.min(1.23, 0.8 + 0.075 * returns) * (wide ? 1.4 : 1);
    if (incoming && elapsed >= 0.64 && !contact && !cue.visible) {
      cue.visible = true;
      score("Hit now!");
    }
    if (elapsed >= 1 && ((incoming && contact) || (!incoming && !wide))) {
      if (incoming) {
        returns++;
        swing = 0;
        score("Rally · " + (returns + 1));
      } else score("CPU returns");
      incoming = !incoming;
      cue.visible = contact = false;
      elapsed = 0;
    }
    if (elapsed > 1.11) {
      if (incoming) cpuPoints++;
      else points++;
      score(
        Math.max(points, cpuPoints) === 3
          ? (points === 3 ? "You win!" : "CPU wins!") + " Tap to replay"
          : (incoming ? "CPU point" : "Your point") + " · Serve",
      );
      cue.visible = incoming = wide = false;
      elapsed = -1;
    }
    const t = Math.max(0, elapsed);
    const direction = incoming ? -1 : 1;
    const distance = wide && !incoming ? 28 : 22;
    const lift = wide && !incoming ? 32 : 48 - 3 * (returns % 3);
    const x = direction * (-11 + distance * t);
    const y = -4 + lift * t * (1 - t);
    const angle = elapsed < 0 ? -0.15 : direction * Math.atan2(distance, -lift * (1 - 2 * t));
    shuttle.scale.setScalar(0.235);
    shuttle.rotation.set(0, 4 * t, angle, "ZYX");
    // The cork is the contact point, with the feathers trailing the flight.
    shuttle.position.set(x - 1.15 * Math.sin(angle), y + 1.15 * Math.cos(angle), 2);
    const hit = swing >= 0 && swing < 0.34 ? Math.sin((swing * Math.PI) / 0.34) : 0;
    const cpuSwing = elapsed < 0 ? 0 : Math.max(0, 1 - 6 * (incoming ? t : 1 - t));
    for (const [bat, side, stroke] of [
      [player, -1, hit],
      [cpu, 1, cpuSwing],
    ] as const) {
      const lean = 0.45 + 0.31 * stroke;
      bat.rotation.z = -side * lean;
      bat.scale.set(side * 0.61, 0.61, 0.61);
      bat.position.set(side * (18 - 7.8 * Math.cos(lean)), -8.3 + 7.8 * Math.sin(lean), 0);
    }
  }

  return {
    group,
    reset,
    begin,
    move,
    release,
    adjust,
    act,
    get active() {
      return elapsed >= 0;
    },
    draw(model: Group, dt: number) {
      if (hoops.visible) shoot(model, dt);
      else rally(model, dt);
      shadow.position.set(model.position.x, -11.35, -5);
      shadow.scale.set((hoops.visible ? 2.25 : 1.2) * (1 - model.position.y * 0.025), 0.33, 1);
    },
  };
}
