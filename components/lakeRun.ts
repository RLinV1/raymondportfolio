import { CatPlayer, type Playground, type Spot } from "./catPlayer";
import { drawEnemy, drawGate, drawPlatform, drawWeapon, type Bolt, type Enemy, type Speck } from "./runArt";
import "./lakeRun.css";

type Mode = "lake" | "leap" | "portal";
type Phase = "leap" | "play" | "prompt" | "crossing" | "arriving" | "upgrade" | "lost" | "won";
type Motion = ReturnType<CatPlayer["step"]>["motion"];

const width = 448;
const height = 224;
const lakeGate = { x: 424, y: 143 };
const ruinsGate = { x: 427, y: 171 };
const home = { x: 304, y: 154 };
const shore = [
  { x: 19, y: 164 },
  { x: 62, y: 145 },
  { x: 108, y: 167 },
  { x: 152, y: 140 },
  { x: 195, y: 157 },
  { x: 233, y: 132 },
  { x: 37, y: 105 },
  { x: 83, y: 86 },
  { x: 130, y: 108 },
  { x: 174, y: 88 },
  { x: 216, y: 107 },
  { x: 260, y: 85 },
  { x: 306, y: 109 },
  { x: 351, y: 88 },
  { x: 396, y: 115 },
];
const lakeSpawns = [
  { x: 43, y: 122 },
  { x: 108, y: 143 },
  { x: 148, y: 111 },
  { x: 203, y: 136 },
  { x: 235, y: 91 },
  { x: 350, y: 78 },
];
const controls: Record<string, string> = {
  a: "a",
  arrowleft: "a",
  d: "d",
  arrowright: "d",
  w: "w",
  arrowup: "w",
  " ": "w",
  s: "s",
  arrowdown: "s",
  f: "f",
  x: "f",
  e: "e",
};
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

function makeArea(pads: Spot[], adventure: "lake" | "ruins"): Playground {
  return { route: [home, home, ...pads], halfWidth: 17, left: 8, right: 440, ceiling: 29, adventure };
}

function makeEnemy(spot: Spot, wing: boolean, boss = false): Enemy {
  return { ...spot, home: spot, health: boss ? 8 : wing ? 2 : 1, wing, boss, flash: 0 };
}

export function startLakeRun(host: HTMLDivElement, mode: Mode, finish: () => void) {
  const previousFocus = document.activeElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = document.createElement("dialog");
  dialog.className = "lake-run";
  dialog.setAttribute("aria-labelledby", "run-title");
  dialog.innerHTML = `
    <header class="run-header">
      <div class="run-identity">
        <h2 id="run-title">Lake Run</h2>
        <p class="run-objective" role="status"></p>
      </div>
      <div class="run-status">
        <span class="run-hearts" role="img"></span>
        <button type="button" class="run-exit" aria-label="Exit game"><span aria-hidden="true">×</span> Exit</button>
      </div>
    </header>
    <div class="run-stage" tabindex="-1" aria-label="Game area">
      <div class="run-world" aria-hidden="true"><canvas width="448" height="224"></canvas></div>
      <section class="run-panel" hidden aria-labelledby="run-panel-title">
        <h3 id="run-panel-title" tabindex="-1"></h3>
        <p></p>
        <div class="run-actions"></div>
      </section>
    </div>
    <footer class="run-footer">
      <p class="run-keys"><span><kbd>A</kbd><kbd>D</kbd> Move</span><span><kbd>Space</kbd> Double jump</span><span><kbd>S</kbd> Drop</span><span><kbd>F</kbd> Harpoon</span><span><kbd>Esc</kbd> Exit</span></p>
      <div class="run-touch" role="group" aria-label="Touch controls">
        <div>
          <button type="button" data-key="a" aria-label="Move left">←</button>
          <button type="button" data-key="d" aria-label="Move right">→</button>
        </div>
        <div>
          <button type="button" data-key="s" aria-label="Drop down">↓</button>
          <button type="button" data-key="w" aria-label="Jump or double jump">↑ <span>Jump</span></button>
          <button type="button" data-key="f" aria-label="Fire harpoon">↗ <span>Fire</span></button>
        </div>
      </div>
    </footer>`;
  const stage = dialog.querySelector<HTMLElement>(".run-stage")!;
  const world = dialog.querySelector<HTMLElement>(".run-world")!;
  const canvas = world.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Lake Run requires a 2D canvas.");
  const background = document.createElement("canvas");
  background.width = width;
  background.height = height;
  ctx.imageSmoothingEnabled = false;

  const sprite = document.createElement("div");
  sprite.className = "run-cat roaming";
  const direction = host.querySelector(".roaming .cat-direction")!.cloneNode(true) as HTMLElement;
  direction.removeAttribute("style");
  sprite.append(direction);
  world.append(sprite);

  const title = dialog.querySelector<HTMLElement>("#run-title")!;
  const objective = dialog.querySelector<HTMLElement>(".run-objective")!;
  const hearts = dialog.querySelector<HTMLElement>(".run-hearts")!;
  const exit = dialog.querySelector<HTMLButtonElement>(".run-exit")!;
  const panel = dialog.querySelector<HTMLElement>(".run-panel")!;
  const panelTitle = panel.querySelector("h3")!;
  const panelText = panel.querySelector("p")!;
  const actions = panel.querySelector<HTMLElement>(".run-actions")!;
  const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>("[data-key]"));
  const abort = new AbortController();
  const { signal } = abort;
  const keyboard = new Map<string, string>();
  const pointers = new Map<number, string>();

  let phase: Phase = "play";
  let floor = 0;
  let area = makeArea(shore, "lake");
  let player = new CatPlayer(home.x, home.y, 0, 0);
  let checkpoint = home;
  let enemies = lakeSpawns.map((spot, i) => makeEnemy(spot, i % 2 === 0));
  const fish = new Set(shore.map((_, index) => index).filter((index) => ![3, 8, 11, 12, 14].includes(index)));
  const fishTotal = fish.size;
  let ruins: typeof import("./ruins") | undefined;
  let maxHealth = 4;
  let health = maxHealth;
  let damage = 1;
  let reload = 0.36;
  let cooldown = 0;
  let invulnerable = 0;
  let gateCooldown = 0;
  let bolts: Bolt[] = [];
  let specks: Speck[] = [];
  let face = -1;
  let elapsed = 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let viewWidth = width;
  let viewHeight = height;
  let zoom = 1;
  let camera = home.x;
  let portalStart = home;
  let closed = false;
  let firing = false;

  function updateHud() {
    const fishCaught = fishTotal - fish.size;
    const instruction = floor
      ? enemies.length
        ? `${enemies.length} ${enemies.length === 1 ? "enemy" : "enemies"} left`
        : "Room clear · Find the gate →"
      : fish.size
        ? `${fishCaught}/${fishTotal} fish · Explore west ← · Portal east →`
        : "All fish caught · Portal east →";
    objective.textContent = instruction;
    hearts.textContent = "♥".repeat(health) + "♡".repeat(maxHealth - health);
    hearts.setAttribute("aria-label", `${health} of ${maxHealth} hearts`);
  }

  function setPhase(next: Phase) {
    phase = next;
    elapsed = 0;
    keyboard.clear();
    pointers.clear();
    buttons.forEach((button) => button.removeAttribute("data-held"));
    player.release();
    firing = false;
    panel.hidden = true;
    dialog.dataset.phase = next;
  }

  function showPanel(
    heading: string,
    text: string,
    choices: { label: string; detail?: string; action: () => void }[],
  ) {
    panelTitle.textContent = heading;
    panelText.textContent = text;
    actions.replaceChildren(
      ...choices.map(({ label, detail, action }, index) => {
        const button = document.createElement("button");
        button.type = "button";
        if (!index) button.className = "run-primary";
        button.textContent = label;
        if (detail) {
          const description = document.createElement("small");
          description.textContent = detail;
          button.append(description);
        }
        button.addEventListener("click", action, { once: true, signal });
        return button;
      }),
    );
    panel.hidden = false;
    panelTitle.focus({ preventScroll: true });
  }

  function resumePlay() {
    setPhase("play");
    stage.focus({ preventScroll: true });
  }

  function promptPortal(fromPortfolio = false) {
    setPhase("prompt");
    showPanel("Enter the portal?", "Three shifting ruins lie beyond the lake. You can exit at any time.", [
      { label: "Enter portal", action: () => void crossPortal(fromPortfolio) },
      {
        label: fromPortfolio ? "Back to portfolio" : "Stay by the lake",
        action: () => {
          if (fromPortfolio) return close();
          gateCooldown = 0.8;
          resumePlay();
        },
      },
    ]);
  }

  async function crossPortal(fromPortfolio: boolean) {
    portalStart = { x: player.x, y: player.y };
    setPhase("crossing");
    objective.textContent = "Crossing the portal";
    stage.focus({ preventScroll: true });
    try {
      const loaded = await import("./ruins");
      if (!closed) ruins = loaded;
    } catch {
      if (closed) return;
      setPhase("prompt");
      showPanel("The portal faded", "The ruins could not load. You can try again or exit at any time.", [
        { label: "Try again", action: () => void crossPortal(fromPortfolio) },
        {
          label: fromPortfolio ? "Back to portfolio" : "Stay by the lake",
          action: () => {
            if (fromPortfolio) return close();
            gateCooldown = 0.8;
            resumePlay();
            updateHud();
          },
        },
      ]);
    }
  }

  function enterRoom(next: number) {
    floor = next;
    const room = ruins!.makeRoom(floor);
    area = makeArea(room.platforms, "ruins");
    checkpoint = room.platforms[0];
    player = new CatPlayer(checkpoint.x, checkpoint.y, 2, 0);
    enemies = room.spawns.map((spot, index) => makeEnemy(spot, index % 2 === 0));
    if (floor === 3) enemies.push(makeEnemy({ x: 340, y: 119 }, true, true));
    ruins!.paintRuins(background, floor);
    title.textContent = `Portal Ruins · ${floor}/3`;
    dialog.dataset.biome = "ruins";
    camera = checkpoint.x;
    face = 1;
    bolts = [];
    cooldown = 0;
    specks = [];
    invulnerable = 1.15;
    setPhase("arriving");
    updateHud();
  }

  function restartRuins() {
    maxHealth = health = 4;
    damage = 1;
    reload = 0.36;
    enterRoom(1);
  }

  function advance() {
    if (floor === 3) {
      setPhase("won");
      showPanel(
        "Ruins cleared",
        "The cat made it through all three rooms. Play again to explore a new route.",
        [{ label: "New run", action: restartRuins }],
      );
      return;
    }
    setPhase("upgrade");
    function choose(change: () => void) {
      change();
      enterRoom(floor + 1);
    }
    showPanel("Choose an upgrade", "Carry one upgrade into the next room.", [
      { label: "Barbed tip", detail: "+1 harpoon damage", action: () => choose(() => damage++) },
      { label: "Quick reel", detail: "Faster harpoon reload", action: () => choose(() => (reload *= 0.68)) },
      {
        label: "Extra heart",
        detail: "+1 heart and full heal",
        action: () =>
          choose(() => {
            health = ++maxHealth;
          }),
      },
    ]);
  }

  function resetLake() {
    health = maxHealth;
    checkpoint = home;
    enemies = lakeSpawns.map((spot, i) => makeEnemy(spot, i % 2 === 0));
    player = new CatPlayer(home.x, home.y, 0, 0);
    bolts = [];
    cooldown = 0;
    camera = home.x;
    face = -1;
    updateHud();
    resumePlay();
  }

  function burst(point: Spot, color: string, count = 9) {
    if (reduced.matches) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 12 + Math.random() * 36;
      specks.push({
        ...point,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        life: 0.24 + Math.random() * 0.3,
        color,
      });
    }
  }

  function hurt(fell = false) {
    if (invulnerable > 0 && !fell) return;
    if (invulnerable <= 0) {
      health--;
      burst({ x: player.x, y: player.y - 10 }, "#fa8c9e");
      updateHud();
    }
    if (!health) {
      bolts = [];
      setPhase("lost");
      showPanel(
        floor ? "Run ended" : "Back to shore",
        floor ? "Try again with a new set of rooms." : "Catch your breath, then head back across the lake.",
        [{ label: floor ? "New run" : "Try again", action: floor ? restartRuins : resetLake }],
      );
      return;
    }
    invulnerable = 1.35;
    if (fell) {
      player = new CatPlayer(checkpoint.x, checkpoint.y, floor ? 2 : 0, 0);
      for (const key of new Set([...keyboard.values(), ...pointers.values()])) {
        if (key === "a" || key === "d") player.press(key);
      }
      bolts = [];
    }
  }

  function fire() {
    if (cooldown > 0) return;
    const origin = { x: player.x, y: player.y - 9 };
    let nearest: Enemy | undefined;
    let range = 125;
    for (const enemy of enemies) {
      const gap = distance(origin, enemy);
      if (gap >= range) continue;
      nearest = enemy;
      range = gap;
    }
    const angle = nearest ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : face > 0 ? 0 : Math.PI;
    if (nearest && Math.abs(nearest.x - origin.x) > 4) face = nearest.x > origin.x ? 1 : -1;
    bolts.push({
      x: origin.x + Math.cos(angle) * 8,
      y: origin.y + Math.sin(angle) * 8,
      dx: Math.cos(angle) * 298,
      dy: Math.sin(angle) * 298,
      age: 0,
    });
    cooldown = reload;
    burst(origin, "#ffe4ac", 4);
  }

  function updateEnemies(dt: number) {
    const body = { x: player.x, y: player.y - 12 };
    for (const [index, enemy] of enemies.entries()) {
      const wave = clock * (enemy.boss ? 1.2 : 1.8) + enemy.home.x;
      const chase = floor && distance(enemy.home, body) < (enemy.boss ? 102 : 60) ? 0.36 : 0;
      const targetX = enemy.home.x + Math.sin(wave) * (enemy.wing ? 16 : 9) + (body.x - enemy.home.x) * chase;
      const targetY =
        enemy.home.y +
        Math.cos(wave * 1.19 + index) * (enemy.wing ? 12 : 4) +
        (body.y - enemy.home.y) * chase;
      enemy.x = mix(enemy.x, targetX, Math.min(1, dt * 6));
      enemy.y = mix(enemy.y, targetY, Math.min(1, dt * 6));
      enemy.flash -= dt;
      if (distance(body, enemy) < (enemy.boss ? 20 : 12)) hurt();
      if (phase !== "play") return;
    }
    if (!bolts.length) return;
    bolts = bolts.filter((bolt) => {
      bolt.x += bolt.dx * dt;
      bolt.y += bolt.dy * dt;
      bolt.age += dt;
      const hit = enemies.findIndex((enemy) => distance(bolt, enemy) < (enemy.boss ? 15 : 8.5));
      if (hit < 0) return bolt.age <= 0.47;
      const enemy = enemies[hit];
      enemy.health -= damage;
      enemy.flash = 0.13;
      burst(enemy, "#ffd279", enemy.health > 0 ? 5 : 12);
      if (enemy.health <= 0) {
        enemies.splice(hit, 1);
        updateHud();
        if (floor && !enemies.length) burst(ruinsGate, "#d7aaff", 22);
      }
      return false;
    });
  }

  function play(dt: number) {
    cooldown = Math.max(0, cooldown - dt);
    invulnerable -= dt;
    gateCooldown -= dt;
    const pose = player.step(dt, area);
    if (pose.axis) face = pose.axis;
    if (firing || keyboardHas("f")) {
      fire();
      firing = false;
    }
    if (player.y > (floor ? 206 : 196)) {
      burst({ x: player.x, y: floor ? 194 : 189 }, floor ? "#a874d6" : "#8bdcec", 14);
      hurt(true);
    }
    if (phase !== "play") return;
    if (!floor && fish.size) {
      for (const index of fish) {
        const pad = shore[index];
        const prize = { x: pad.x, y: pad.y - 13 };
        if (distance({ x: player.x, y: player.y - 11 }, prize) >= 15) continue;
        fish.delete(index);
        burst(prize, "#ffdc79");
        updateHud();
      }
    }
    updateEnemies(dt);
    if (phase !== "play") return;
    if (floor || pose.axis > 0) inspectGate();
    if (phase === "play")
      poseCat(player.x, player.y - (reduced.matches ? 0 : pose.bob), pose.motion, pose.squash);
  }

  function inspectGate() {
    if (gateCooldown > 0) return;
    if (!floor && player.x > 414 && Math.abs(player.y - lakeGate.y) < 32) promptPortal();
    if (floor && !enemies.length && distance(player, ruinsGate) < 24) advance();
  }

  function keyboardHas(key: string) {
    return [...keyboard.values(), ...pointers.values()].includes(key);
  }

  function press(key: string) {
    if (key === "f") firing = true;
    else if (key === "e") inspectGate();
    else player.press(key);
  }

  function keyDown(event: KeyboardEvent) {
    if (phase !== "play" || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const key = controls[event.key.toLowerCase()];
    if (!key || (event.key === " " && event.target instanceof HTMLButtonElement)) return;
    event.preventDefault();
    if (!event.repeat) {
      keyboard.set(event.code, key);
      press(key);
    }
  }

  function keyUp(event: KeyboardEvent) {
    const key = keyboard.get(event.code);
    if (!key) return;
    keyboard.delete(event.code);
    if (!keyboardHas(key)) player.keys.delete(key);
  }

  function release() {
    keyboard.clear();
    pointers.clear();
    buttons.forEach((button) => button.removeAttribute("data-held"));
    player.release();
    firing = false;
  }

  function poseCat(x: number, y: number, motion: Motion, scale = 1, spin = 0, alpha = 1) {
    sprite.dataset.motion = motion;
    const size = 0.58 * scale;
    sprite.style.transform = `translate(${Math.round(x - 21)}px, ${Math.round(y - 41)}px)`;
    sprite.style.opacity = String(alpha);
    direction.style.transform = `rotate(${spin}deg) scale(${face * -size * (1 + (1 - scale) * 0.16)}, ${size})`;
  }

  function transition() {
    if (phase === "leap") {
      const t = Math.min(1, elapsed / (reduced.matches ? 0.16 : 0.64));
      poseCat(mix(263, player.x, t), mix(153, player.y, t) - Math.sin(t * Math.PI) * 24, "flight");
      if (t === 1) {
        burst(player, "#a0ded3");
        resumePlay();
      }
      return;
    }
    if (phase === "crossing") {
      const t = Math.min(1, elapsed / (reduced.matches ? 0.2 : 1.24));
      const slide = ease(Math.min(1, t * 1.2));
      const suction = ease(Math.max(0, (t - 0.38) / 0.62));
      face = 1;
      poseCat(
        mix(portalStart.x, lakeGate.x, slide),
        mix(portalStart.y, lakeGate.y - 10, slide) - Math.sin(t * Math.PI) * 15,
        "flight",
        1 - suction * 0.92,
        reduced.matches ? 0 : suction * 300,
        1 - suction,
      );
      if (t === 1 && ruins) enterRoom(1);
      return;
    }
    if (phase === "arriving") {
      const t = Math.min(1, elapsed / (reduced.matches ? 0.16 : 0.71));
      poseCat(
        checkpoint.x,
        checkpoint.y - (1 - ease(t)) * 25,
        "flight",
        0.35 + 0.65 * ease(t),
        reduced.matches ? 0 : (1 - t) * -70,
        Math.min(1, t * 3),
      );
      if (t === 1) {
        burst(checkpoint, "#e3b6ff", 13);
        resumePlay();
      }
    }
  }

  function render(dt: number) {
    const t = reduced.matches ? 0 : clock;
    ctx!.clearRect(0, 0, width, height);
    if (floor) ctx!.drawImage(background, 0, 0);
    else {
      ctx!.fillStyle = "#c8f6fa";
      for (let i = 0; i < 12; i++) {
        const x = (i * 37 + i * i * 7) % 240;
        ctx!.globalAlpha = 0.11 + Math.max(0, Math.sin(t * 0.8 + i * 1.9)) * 0.23;
        ctx!.fillRect(x, 154 + ((i * 19) % 62), ((i % 3) + 1) * 3, 1);
      }
      ctx!.globalAlpha = 1;
    }
    for (let i = 2; i < area.route.length; i++)
      drawPlatform(ctx!, area.route[i], !!floor, !floor && fish.has(i - 2), t);
    const gate = floor ? ruinsGate : lakeGate;
    if (!floor || !enemies.length)
      drawGate(
        ctx!,
        gate.x,
        gate.y - 20,
        t,
        phase === "crossing" ? 1 + Math.sin(Math.min(1, elapsed) * Math.PI) * 0.36 : 0.88,
      );
    else {
      ctx!.globalAlpha = 0.25;
      drawGate(ctx!, gate.x, gate.y - 20, 0, 0.73);
      ctx!.globalAlpha = 1;
    }
    if (phase === "arriving") drawGate(ctx!, checkpoint.x, checkpoint.y - 31, t, 0.74 * (1 - elapsed / 0.8));
    enemies.forEach((enemy) => drawEnemy(ctx!, enemy, t));
    if (phase === "play" || phase === "prompt") {
      if (bolts.length) {
        for (const bolt of bolts) drawWeapon(ctx!, player, face, bolt);
      } else {
        drawWeapon(ctx!, player, face, null);
      }
      if (phase === "play" && invulnerable > 0 && !reduced.matches)
        sprite.style.opacity = Math.floor(clock * 15) % 2 ? ".57" : "1";
    }
    for (const speck of specks) {
      speck.life -= dt;
      speck.x += speck.dx * dt;
      speck.y += speck.dy * dt;
      ctx!.globalAlpha = clamp(speck.life * 3.4, 0, 1);
      ctx!.fillStyle = speck.color;
      ctx!.fillRect(Math.round(speck.x), Math.round(speck.y), 2, 1);
    }
    ctx!.globalAlpha = 1;
    specks = specks.filter(({ life }) => life > 0);
    const target = phase === "crossing" ? lakeGate.x : player.x;
    camera = mix(camera, target, reduced.matches ? 1 : Math.min(1, dt * 7));
    const visible = Math.min(width, viewWidth / zoom);
    const center = clamp(camera, visible / 2, width - visible / 2);
    world.style.transform = `translate(${Math.round(viewWidth / 2 - center * zoom)}px, ${Math.round((viewHeight - height * zoom) / 2)}px) scale(${zoom})`;
  }

  function animate(now: number) {
    const dt = last ? clamp((now - last) / 1000, 0, 0.038) : 0;
    last = now;
    clock += dt;
    elapsed += dt;
    if (phase === "play") play(dt);
    else transition();
    render(dt);
    frame = requestAnimationFrame(animate);
  }

  function visibility() {
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden) release();
    else frame = requestAnimationFrame(animate);
  }

  function measure() {
    viewWidth = stage.clientWidth;
    viewHeight = stage.clientHeight;
    if (!viewWidth || !viewHeight) return;
    zoom = Math.max(Math.min(viewWidth / width, viewHeight / height), viewHeight / 296);
  }

  const resize = new ResizeObserver(measure);
  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    abort.abort();
    resize.disconnect();
    dialog.close();
    dialog.remove();
    document.dispatchEvent(new Event("lakerun"));
    finish();
    if (
      previousFocus instanceof HTMLElement &&
      previousFocus.isConnected &&
      previousFocus !== document.body
    ) {
      previousFocus.focus({ preventScroll: true });
    }
  }

  exit.addEventListener("click", close, { signal });
  dialog.addEventListener(
    "cancel",
    (event) => {
      event.preventDefault();
      close();
    },
    { signal },
  );
  dialog.addEventListener("close", close, { signal });
  dialog.addEventListener("keydown", keyDown, { signal });
  window.addEventListener("keyup", keyUp, { signal });
  window.addEventListener("blur", release, { signal });
  document.addEventListener("visibilitychange", visibility, { signal });
  for (const button of buttons) {
    button.addEventListener(
      "pointerdown",
      (event) => {
        if (phase !== "play" || event.button !== 0 || button.hasAttribute("data-held")) return;
        event.preventDefault();
        const key = button.dataset.key!;
        button.setPointerCapture(event.pointerId);
        button.dataset.held = String(event.pointerId);
        pointers.set(event.pointerId, key);
        press(key);
      },
      { signal },
    );
    const end = (event: PointerEvent) => {
      if (button.dataset.held !== String(event.pointerId)) return;
      button.removeAttribute("data-held");
      const key = pointers.get(event.pointerId)!;
      pointers.delete(event.pointerId);
      if (!keyboardHas(key)) player.keys.delete(key);
    };
    button.addEventListener("pointerup", end, { signal });
    button.addEventListener("pointercancel", end, { signal });
    button.addEventListener("lostpointercapture", end, { signal });
    button.addEventListener(
      "click",
      (event) => {
        if (event.detail || phase !== "play") return;
        const key = button.dataset.key!;
        press(key);
        if (!keyboardHas(key)) player.keys.delete(key);
      },
      { signal },
    );
    button.addEventListener("contextmenu", (event) => event.preventDefault(), { signal });
  }

  document.body.append(dialog);
  dialog.showModal();
  document.dispatchEvent(new Event("lakerun"));
  resize.observe(stage);
  measure();
  updateHud();
  if (mode === "portal") {
    const x = 397;
    player = new CatPlayer(x, 154 - (x - 330) * 0.12, 0, 0);
    camera = x;
    face = 1;
    poseCat(player.x, player.y, "rest");
    promptPortal(true);
  } else if (mode === "leap") {
    const landing = shore[5];
    player = new CatPlayer(landing.x, landing.y, 7, 0);
    camera = landing.x;
    setPhase("leap");
    stage.focus({ preventScroll: true });
  } else {
    resumePlay();
  }
  visibility();
  return close;
}
