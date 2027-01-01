import type { Playground, Spot } from "./catPlayer";

// Follow the same ledges as the cat, with a short head start before each hop.
export function createMouse(sprite: HTMLElement) {
  let perch = 1;
  let direction = 1;
  let elapsed = 0;
  let phase: "idle" | "ready" | "tagged" | "hop" = "idle";

  function move(next: typeof phase) {
    phase = next;
    elapsed = 0;
    sprite.toggleAttribute("data-tagged", next === "tagged");
  }

  return function update(
    dt: number,
    cat: Spot,
    area: Playground,
    px: number,
    scale: number,
    reduced: boolean,
  ) {
    const { route } = area;
    const from = route[perch];
    const dx = cat.x - from.x;
    const dy = cat.y - from.y;
    elapsed += dt;
    if (phase === "idle" && Math.abs(dx) < 21 * scale && dy > -12 && dy < 15 * scale) {
      move("ready");
    }
    if (phase === "ready" && Math.abs(dx) < 10 * scale && dy >= -3 && dy < 12 * scale) {
      move("tagged");
    }
    if ((phase === "ready" && elapsed > 0.16) || (phase === "tagged" && elapsed > 0.65)) {
      if (perch === route.length - 1) direction = -1;
      if (perch === 1) direction = 1;
      move("hop");
    }

    let { x, y } = from;
    let facing = dx > 0 ? -1 : 1;
    if (phase === "hop") {
      const to = route[perch + direction];
      const t = reduced ? 1 : Math.min(1, elapsed / 0.43);
      x += (to.x - from.x) * t;
      y += (to.y - from.y) * t - 4 * t * (1 - t) * (12 + Math.abs(to.y - from.y) * 0.35);
      facing = to.x > from.x ? -1 : 1;
      if (t === 1) {
        perch += direction;
        move("idle");
      }
    }
    const origin = route[1];
    sprite.style.transform = `translate(${(x - origin.x) * px}px, ${(y - origin.y) * px}px) translate(-40%, -100%) scale(${facing * scale}, ${scale})`;
    return phase !== "idle";
  };
}
