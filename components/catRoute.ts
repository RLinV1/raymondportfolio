// Positions are on the same pixel grid as the lake artwork. The cat's feet
// sit at (302,154) when its sprite is at rest on the cliff.
import { CatPlayer, type Playground, type Spot } from "./catPlayer";
import { createMouse } from "./catMouse";
const home = { x: 302, y: 154 };
const cliff = { x: 278, y: 154 };
const ease = (t: number) => t * t * (3 - 2 * t);

export function catRoute(host: HTMLDivElement) {
  const world = host.parentElement!;
  const cat = host.querySelector<HTMLElement>(".roaming")!;
  const updateMouse = createMouse(host.querySelector<HTMLElement>(".cat-mouse")!);
  const controls = Array.from(host.querySelectorAll<HTMLButtonElement>("[data-control]"));
  const pads = Array.from(host.querySelectorAll<HTMLButtonElement>(".cat-ledge"));
  const score = host.querySelector<HTMLElement>(".fish-score")!;
  const counter = score.querySelector<HTMLElement>("[role=status]")!;
  const replay = score.querySelector("button")!;
  const launch = host.querySelector<HTMLButtonElement>(".lake-start")!;
  const gate = host.querySelector<HTMLButtonElement>(".cat-gate")!;
  let running = false;
  let stopRun: (() => void) | undefined;
  let atEdge = 0;
  const caught = new Set<number>();
  let fishHeight = 0;
  function collect(index: number) {
    if (caught.has(index)) return;
    caught.add(index);
    pads[index].setAttribute("data-caught", "");
    const complete = caught.size === pads.length;
    host.dataset.score = String(caught.size);
    score.toggleAttribute("data-complete", complete);
    counter.textContent = complete ? `All ${pads.length} caught!` : `${caught.size} / ${pads.length} fish`;
  }
  function refill() {
    caught.clear();
    pads.forEach((pad) => pad.removeAttribute("data-caught"));
    score.removeAttribute("data-complete");
    delete host.dataset.score;
    counter.textContent = "";
    request(0);
  }
  replay.addEventListener("click", refill);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let route: Spot[] = [];
  let area: Playground;
  let player: CatPlayer | undefined;
  // Space belongs to a focused button until a movement key takes control.
  let steering = false;
  let position = home;
  let departure: Spot | undefined;
  let verticalSpeed = 0;
  let current = 0,
    goal = 0,
    queued: number | undefined;
  let phase: "rest" | "walking" | "crouch" | "flight" | "land" = "rest";
  let elapsed = 0,
    hold = 2.7,
    last = 0,
    frame = 0,
    wake = 0;
  let returning = false;
  let visible = false,
    manual = false;
  let px = 1,
    scale = 1;
  const element = cat.querySelector<HTMLElement>(".cat-direction")!;
  let direction = 1;
  const face = (left: boolean) => {
    direction = left ? 1 : -1;
  };
  function pose(x: number, y: number, squash = 1) {
    position = { x, y };
    cat.style.transform = "translate(" + (x - home.x) * px + "px," + (y - home.y) * px + "px)";
    element.style.transform =
      "scale(" + direction * scale * (1 + (1 - squash) * 0.38) + "," + squash * scale + ")";
  }
  function stage(next: typeof phase) {
    phase = next;
    elapsed = 0;
    cat.dataset.motion = next;
  }
  function layout() {
    const bounds = world.getBoundingClientRect();
    px = bounds.height / 224;
    const compact = matchMedia("(max-width:860px)").matches;
    const leftEdge = bounds.left - (compact ? 172 * px : 0);
    const heading = document.getElementById("hero-title")?.getBoundingClientRect();
    const top = (76 - bounds.top - window.scrollY) / px;
    // Short viewports leave less space between the ledges and the heading.
    const ceiling = compact && heading ? (heading.bottom - bounds.top) / px : top;
    scale = compact ? 0.66 : 1;
    const highest = Math.max(compact ? 105 : 78, Math.ceil(ceiling + scale * 40 + 7));
    // Keep the first landing to the left of the cliff, even on narrow desktops.
    const a = compact
      ? Math.max(253, Math.ceil((8 - leftEdge) / px) + 16)
      : Math.max(256, Math.min(264, Math.round((window.innerWidth * 0.5 + 12 - leftEdge) / px)));
    const c = Math.min(387, Math.floor((window.innerWidth - 10 - leftEdge) / px) - (compact ? 16 : 23));
    const lower = compact ? 138 : 128;
    const middle = Math.round((a + c) / 2);
    const width = compact ? 26 : 32;
    fishHeight = compact ? 10 : 13;
    host.style.setProperty("--fish-height", fishHeight * px + "px");
    route = [
      home,
      cliff,
      { x: a, y: lower },
      { x: a + 13, y: highest },
      { x: middle, y: Math.max(compact ? 121 : 101, Math.round((highest + lower) / 2) - 2) },
      { x: c - (compact ? 12 : 4), y: highest + 4 },
      { x: compact ? c : c + 6, y: lower - 2 },
    ];
    pads.forEach((pad, i) => {
      const spot = route[i + 2];
      pad.style.left = (spot.x - (compact ? 172 : 0)) * px + "px";
      pad.style.top = spot.y * px + "px";
      pad.style.width = px * width + "px";
      pad.style.setProperty("--fish-delay", -i * 0.7 + "s");
    });
    area = {
      route,
      halfWidth: width / 2,
      left: Math.max(251, (8 - leftEdge) / px + 17 * scale),
      right: Math.min(426, (window.innerWidth - 8 - leftEdge) / px - 19 * scale),
      ceiling: ceiling + 40 * scale,
    };
    gate.style.left = (area.right - (compact ? 172 : 0)) * px + "px";
    gate.style.top = (154 - Math.max(0, area.right - 330) * 0.12) * px + "px";
    gate.style.width = px * 20 * scale + "px";
    if (player) {
      player.resize(area);
      pose(player.x, player.y);
    } else {
      pose(route[current].x, route[current].y);
    }
    schedule();
  }
  function next(to: number, requested = false) {
    // A tap made mid-flight applies to the next jump, never the automatic one in progress.
    manual = requested;
    const from = departure ?? route[current],
      dest = route[to];
    if (!departure && to === current) {
      if (manual && current >= 2) collect(current - 2);
      rest();
      return;
    }
    goal = to;
    face(dest.x < from.x);
    if (reduced.matches) {
      current = goal;
      pose(dest.x, dest.y);
      if (manual && current >= 2) collect(current - 2);
      rest();
      return;
    }
    stage(!departure && current < 2 && to < 2 ? "walking" : "crouch");
  }
  function rest() {
    departure = undefined;
    stage("rest");
    const lastPad = current === route.length - 1;
    hold = current === 0 ? 10 : manual ? 4 : lastPad ? 1.8 : current === 1 ? 0.45 : 0.62;
    if (lastPad) returning = true;
    if (current === 0) returning = manual = false;
    pads.forEach((pad, i) => (pad.dataset.occupied = String(current === i + 2)));
  }
  function request(to: number) {
    if (player) {
      release();
      departure = position;
      player = undefined;
      delete host.dataset.playing;
      next(to, true);
      schedule();
      return;
    }
    if (to === current && phase === "rest" && current === 0) return;
    queued = to === current && phase === "rest" && caught.has(to - 2) ? 0 : to;
    schedule();
  }
  function jump(i: number) {
    return () => request(i + 2);
  }
  const handlers = pads.map((pad, i) => {
    const go = jump(i);
    pad.addEventListener("click", go);
    return go;
  });
  function key(event: KeyboardEvent) {
    if (event.target instanceof Element && event.target.closest(".cat-touch")) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const support = player?.support ?? current;
    const index = support < 2 ? (event.key === "ArrowRight" ? 3 : 2) : support + 1;
    request(
      event.key === "ArrowDown"
        ? 0
        : event.key === "ArrowLeft"
          ? Math.max(2, index - 2)
          : Math.min(route.length - 1, index),
    );
  }
  host.addEventListener("keydown", key);
  function play(event: KeyboardEvent) {
    if (running) return;
    const key = event.key.toLowerCase();
    if (!["a", "d", "w", "s", " "].includes(key) && !(player && key === "escape")) return;
    if (
      !visible ||
      document.hidden ||
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      document.querySelector(".guide-chat,dialog[open]")
    )
      return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest("input,textarea,select,[role=textbox]") ||
        (key === " " && !steering && target.closest("button,a,[role=button]")))
    )
      return;
    if (event.repeat) {
      if (player?.keys.has(key)) event.preventDefault();
      return;
    }
    const rect = cat.getBoundingClientRect();
    if (rect.bottom < 70 || rect.top > innerHeight) return;
    event.preventDefault();
    if (key === "escape") return request(0);
    steering = true;
    press(key);
  }
  function press(key: string) {
    if (!player) {
      const airborne = phase === "flight";
      player = new CatPlayer(
        position.x,
        position.y,
        airborne ? -1 : current < 2 ? 0 : current,
        airborne ? verticalSpeed : 0,
      );
      queued = undefined;
      departure = undefined;
      host.dataset.playing = "true";
    }
    player.press(key);
    if (!frame) last = performance.now();
    schedule();
  }
  function keyUp(event: KeyboardEvent) {
    if (player?.keys.delete(event.key.toLowerCase())) schedule();
  }
  function release() {
    steering = false;
    controls.forEach((button) => button.removeAttribute("data-held"));
    if (!player) return;
    player.release();
    schedule();
  }
  // Each thumb owns one button. Capturing the pointer keeps a hold active
  // when it drifts off the button and releases it even outside the scene.
  function touchStart(event: PointerEvent) {
    const button = event.currentTarget as HTMLButtonElement;
    if (event.button !== 0 || document.querySelector(".guide-chat,dialog[open]")) return;
    event.preventDefault();
    if (button.hasAttribute("data-held")) return;
    button.setPointerCapture(event.pointerId);
    button.dataset.held = String(event.pointerId);
    press(button.dataset.control!);
  }
  function touchEnd(event: PointerEvent) {
    const button = event.currentTarget as HTMLButtonElement;
    if (button.dataset.held !== String(event.pointerId)) return;
    button.removeAttribute("data-held");
    if (player?.keys.delete(button.dataset.control!)) schedule();
  }
  function activate(event: MouseEvent) {
    // Keyboard and assistive technology can activate a button without a pointer.
    if (event.detail !== 0) return;
    const key = (event.currentTarget as HTMLButtonElement).dataset.control!;
    press(key);
    player?.keys.delete(key);
  }
  const listeners = new AbortController();
  async function openRun(mode: "lake" | "leap" | "portal") {
    if (running || document.querySelector("dialog[open],.guide-chat")) return;
    running = true;
    release();
    launch.setAttribute("aria-busy", "true");
    function finish() {
      running = false;
      stopRun = undefined;
      atEdge = 0;
      gate.removeAttribute("data-near");
      if (player) {
        player = new CatPlayer(home.x, home.y, 0, 0);
        face(true);
      }
      resume();
    }
    try {
      const { startLakeRun } = await import("./lakeRun");
      if (!listeners.signal.aborted) stopRun = startLakeRun(host, mode, finish);
    } catch {
      finish();
      launch.title = "Couldn't load Lake Run. Tap to retry.";
    } finally {
      launch.removeAttribute("aria-busy");
    }
  }
  launch.addEventListener("click", () => openRun("lake"), { signal: listeners.signal });
  gate.addEventListener("click", () => openRun("portal"), { signal: listeners.signal });
  controls.forEach((button) => {
    const { signal } = listeners;
    button.addEventListener("pointerdown", touchStart, { signal });
    button.addEventListener("pointerup", touchEnd, { signal });
    button.addEventListener("pointercancel", touchEnd, { signal });
    button.addEventListener("lostpointercapture", touchEnd, { signal });
    button.addEventListener("click", activate, { signal });
    button.addEventListener("contextmenu", (event) => event.preventDefault(), { signal });
  });
  window.addEventListener("keydown", play);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", release);
  document.addEventListener("focusin", release);
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden || running) return;
    const dt = last
      ? Math.max(0, Math.min(!player && phase === "rest" ? 0.25 : 0.05, (now - last) / 1000))
      : 0;
    last = now;
    stepCat(dt);
    if (updateMouse(dt, position, area, px, scale, reduced.matches)) schedule();
  }
  function stepCat(dt: number) {
    if (player) {
      const { axis, motion, squash, bob, active } = player.step(dt, area);
      const right = player.x >= area.right && axis > 0;
      gate.toggleAttribute("data-near", player.x >= area.right - 30 && player.y > 125);
      atEdge = right || (player.x <= area.left && axis < 0 && motion === "flight") ? atEdge + dt : 0;
      if (atEdge > 0.12) {
        void openRun(right ? "portal" : "leap");
        return;
      }
      if (player.support !== 0 && caught.size < pads.length) {
        for (let i = 0; i < pads.length; i++) {
          const pad = route[i + 2];
          const height = player.y - (pad.y - fishHeight);
          if (Math.abs(player.x - pad.x) <= 14 * scale && height >= -3 && height <= 30 * scale) collect(i);
        }
      }
      if (axis) face(axis < 0);
      if (motion !== phase) stage(motion);
      pose(
        player.x,
        player.y - (reduced.matches ? 0 : bob),
        reduced.matches && motion !== "crouch" ? 1 : squash,
      );
      if (active || atEdge) schedule();
      return;
    }
    elapsed += dt;
    const from = departure ?? route[current],
      dest = route[goal];
    if (phase === "rest") {
      if (queued !== undefined) {
        const requested = queued;
        queued = undefined;
        next(requested, true);
      } else if (reduced.matches) {
        return;
      } else if (
        cat.matches(":hover,:focus-within,[data-happy=true]") ||
        document.querySelector(".guide-chat") ||
        host.matches(":focus-visible, :has(:focus-visible)")
      ) {
        elapsed = 0;
      } else if (elapsed >= hold) {
        next(manual ? 0 : returning ? current - 1 : current + 1);
      }
      if (phase === "rest") {
        // A sleeping cat needs no per-frame work.
        wake = window.setTimeout(() => {
          last = performance.now() - 150;
          schedule();
        }, 150);
        return;
      }
    } else if (phase === "walking") {
      const t = Math.min(1, elapsed / 1.02);
      pose(from.x + (dest.x - from.x) * ease(t), home.y - Math.abs(Math.sin(t * Math.PI * 4)) * 0.88);
      if (t === 1) {
        current = goal;
        rest();
      }
    } else if (phase === "crouch") {
      const t = Math.min(1, elapsed / 0.14);
      pose(from.x, from.y, 1 - 0.17 * ease(t));
      if (t === 1) {
        verticalSpeed = 0;
        stage("flight");
      }
    } else if (phase === "flight") {
      // Choose the takeoff speed from the desired apex and solve for the descending landing.
      const apex = Math.max(area.ceiling, Math.min(from.y, dest.y) - (scale < 1 ? 8 : 12));
      const g = 286;
      const rise = Math.sqrt((2 * (from.y - apex)) / g);
      const duration = rise + Math.sqrt((2 * (dest.y - apex)) / g);
      const t = Math.min(duration, elapsed);
      verticalSpeed = g * (t - rise);
      pose(
        from.x + ((dest.x - from.x) * t) / duration,
        apex + 0.5 * g * (t - rise) ** 2,
        1 + 0.08 * Math.sin((Math.PI * t) / duration),
      );
      if (t === duration) {
        current = goal;
        if (manual && current >= 2) collect(current - 2);
        departure = undefined;
        stage("land");
      }
    } else {
      const t = Math.min(1, elapsed / 0.21);
      pose(from.x, from.y, 1 - 0.16 * Math.sin(t * Math.PI) * (1 - t * 0.45));
      if (t === 1) {
        rest();
        if (!current) {
          face(true);
          pose(home.x, home.y);
        }
      }
    }
    schedule();
  }
  function schedule() {
    clearTimeout(wake);
    if (!frame && !running && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (!visible || document.hidden) release();
    last = 0;
    schedule();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  observer.observe(world);
  const resize = new ResizeObserver(layout);
  resize.observe(world);
  layout();
  window.addEventListener("resize", layout);
  document.addEventListener("visibilitychange", resume);
  reduced.addEventListener("change", resume);
  return () => {
    listeners.abort();
    stopRun?.();
    cancelAnimationFrame(frame);
    clearTimeout(wake);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("resize", layout);
    document.removeEventListener("visibilitychange", resume);
    reduced.removeEventListener("change", resume);
    host.removeEventListener("keydown", key);
    replay.removeEventListener("click", refill);
    window.removeEventListener("keydown", play);
    window.removeEventListener("keyup", keyUp);
    window.removeEventListener("blur", release);
    document.removeEventListener("focusin", release);
    pads.forEach((pad, i) => pad.removeEventListener("click", handlers[i]));
  };
}
