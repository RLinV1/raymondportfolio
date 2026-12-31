// Positions are on the same pixel grid as the lake artwork. The cat's feet
// sit at (302,154) when its sprite is at rest on the cliff.
type Spot = { x: number; y: number };
const home = { x: 302, y: 154 };
const cliff = { x: 278, y: 154 };
const ease = (t: number) => t * t * (3 - 2 * t);

export function catRoute(host: HTMLDivElement) {
  const world = host.parentElement!;
  const cat = host.querySelector<HTMLElement>(".roaming")!;
  const pads = Array.from(host.querySelectorAll<HTMLButtonElement>(".cat-ledge"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let route: Spot[] = [];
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
    scale = compact ? 0.78 : 1;
    const highest = Math.max(compact ? 118 : 82, Math.ceil(ceiling + scale * 40 + 13));
    // Keep the first landing to the left of the cliff, even on narrow desktops.
    const a = compact
      ? Math.max(253, Math.ceil((8 - leftEdge) / px) + 16)
      : Math.max(256, Math.min(264, Math.round((window.innerWidth * 0.5 + 12 - leftEdge) / px)));
    const c = Math.min(387, Math.floor((window.innerWidth - 10 - leftEdge) / px) - (compact ? 16 : 23));
    route = [
      home,
      cliff,
      { x: a, y: Math.max(highest + 3, compact ? 138 : 128) },
      {
        x: compact ? Math.min(323, c - 44) : Math.round((a + c) / 2),
        y: Math.max(highest, compact ? 121 : 101),
      },
      { x: c, y: compact ? 137 : highest },
    ];
    pads.forEach((pad, i) => {
      const spot = route[i + 2];
      pad.style.left = (spot.x - (compact ? 172 : 0)) * px + "px";
      pad.style.top = spot.y * px + "px";
      pad.style.width = px * (compact ? 31 : 36) + "px";
    });
    pose(route[current].x, route[current].y);
    schedule();
  }
  function next(to: number) {
    const from = route[current],
      dest = route[to];
    if (to === current) {
      rest();
      return;
    }
    goal = to;
    face(dest.x < from.x);
    if (reduced.matches) {
      current = goal;
      pose(dest.x, dest.y);
      rest();
      return;
    }
    stage(current < 2 && to < 2 ? "walking" : "crouch");
  }
  function rest() {
    stage("rest");
    hold = current === 0 ? 10 : manual ? 4 : current === 4 ? 1.8 : current === 1 ? 0.45 : 0.62;
    if (current === 4) returning = true;
    if (current === 0) returning = manual = false;
    pads.forEach((pad, i) => (pad.dataset.occupied = String(current === i + 2)));
  }
  function request(to: number) {
    if (to === current && phase === "rest" && current === 0) return;
    manual = true;
    queued = to === current && phase === "rest" ? 0 : to;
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
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const index = current < 2 ? (event.key === "ArrowRight" ? 3 : 2) : current + 1;
    request(
      event.key === "ArrowDown" ? 0 : event.key === "ArrowLeft" ? Math.max(2, index - 2) : Math.min(4, index),
    );
  }
  host.addEventListener("keydown", key);
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(phase === "rest" ? 0.25 : 0.05, (now - last) / 1000) : 0;
    last = now;
    elapsed += dt;
    const from = route[current],
      dest = route[goal];
    if (phase === "rest") {
      if (queued !== undefined) {
        const requested = queued;
        queued = undefined;
        next(requested);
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
      if (t === 1) stage("flight");
    } else if (phase === "flight") {
      // Choose the takeoff speed from the desired apex and solve for the descending landing.
      const apex = Math.min(from.y, dest.y) - (scale < 1 ? 8 : 12);
      const g = 286;
      const rise = Math.sqrt((2 * (from.y - apex)) / g);
      const duration = rise + Math.sqrt((2 * (dest.y - apex)) / g);
      const t = Math.min(duration, elapsed);
      pose(
        from.x + ((dest.x - from.x) * t) / duration,
        apex + 0.5 * g * (t - rise) ** 2,
        1 + 0.08 * Math.sin((Math.PI * t) / duration),
      );
      if (t === duration) {
        current = goal;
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
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resume() {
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
    cancelAnimationFrame(frame);
    clearTimeout(wake);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("resize", layout);
    document.removeEventListener("visibilitychange", resume);
    reduced.removeEventListener("change", resume);
    host.removeEventListener("keydown", key);
    pads.forEach((pad, i) => pad.removeEventListener("click", handlers[i]));
  };
}
