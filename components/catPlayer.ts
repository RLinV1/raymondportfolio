export type Spot = { x: number; y: number };
export type Playground = {
  route: Spot[];
  halfWidth: number;
  left: number;
  right: number;
  ceiling: number;
  adventure?: "lake" | "ruins";
};

// Follow the slight slope of the painted cliff, in artwork pixels.
const ground = (x: number) => 154 - Math.max(0, x - 330) * 0.12;
const gravity = 440;
const speed = 108;

export class CatPlayer {
  keys = new Set<string>();
  private jumpBuffer = 0;
  private grace = 0;
  private vx = 0;
  private landing = 0;
  private stride = 0;
  private tap = 0;
  private airJump = false;

  constructor(
    public x: number,
    public y: number,
    // -1 in flight, 0 on the cliff, 2 and up on the floating ledges.
    public support: number,
    private vy: number,
  ) {}

  press(key: string) {
    this.keys.add(key);
    // Preserve very short taps, even if keyup arrives before the next frame.
    if (key === "a" || key === "d") this.tap = key === "a" ? -1 : 1;
    if (key === " " || key === "w") this.jumpBuffer = 0.13;
    if (key === "s" && this.support > 0) {
      this.support = -1;
      this.grace = this.jumpBuffer = 0;
      this.y += 1;
      this.vy = 38;
    }
  }

  release() {
    this.keys.clear();
    this.tap = this.jumpBuffer = this.vx = 0;
  }

  resize(area: Playground) {
    if (this.support > 0) {
      const pad = area.route[this.support];
      this.x = pad.x;
      this.y = pad.y;
    }
    this.x = Math.max(area.left, Math.min(this.x, area.right));
    if (this.support === 0) this.y = ground(this.x);
  }

  step(dt: number, area: Playground) {
    const axis = Number(this.keys.has("d")) - Number(this.keys.has("a")) || this.tap;
    if (dt > 0) this.tap = 0;
    const acceleration = (this.support < 0 ? 820 : 1450) * dt;
    const target = axis * speed;
    this.vx += Math.max(-acceleration, Math.min(acceleration, target - this.vx));
    const before = this.x;
    this.x = Math.max(area.left, Math.min(area.right, this.x + this.vx * dt));
    const moving = this.x !== before;
    const over = (pad: Spot) => Math.abs(this.x - pad.x) <= area.halfWidth;

    // Allow a jump just after leaving an edge or just before touching down.
    if (this.support >= 0) {
      this.grace = 0.09;
      this.airJump = !!area.adventure;
    }
    if (this.jumpBuffer > 0 && (this.grace > 0 || this.airJump)) {
      if (this.grace <= 0) this.airJump = false;
      this.grace = this.jumpBuffer = 0;
      this.vy = -Math.sqrt(2 * gravity * Math.min(40, Math.max(0, this.y - area.ceiling)));
      this.support = -1;
    }
    this.jumpBuffer -= dt;
    this.grace -= dt;
    this.landing -= dt;
    if (this.support > 0 && !over(area.route[this.support])) this.support = -1;
    const onCliff = !area.adventure || (area.adventure === "lake" && this.x >= 248);
    if (this.support === 0 && !onCliff) this.support = -1;
    if (this.support < 0) {
      const previous = this.y;
      this.y += this.vy * dt + 0.5 * gravity * dt * dt;
      this.vy += gravity * dt;
      // Only collide from above. Test the full distance covered this frame.
      if (this.vy >= 0) {
        for (let i = 2; i < area.route.length; i++) {
          const pad = area.route[i];
          if (previous <= pad.y && this.y >= pad.y && over(pad)) {
            this.y = pad.y;
            this.support = i;
          }
        }
        if (onCliff && this.y >= ground(this.x)) this.support = 0;
        if (this.support >= 0) {
          this.vy = 0;
          this.landing = 0.15;
        }
      }
    }
    if (this.support === 0) this.y = ground(this.x);
    if (moving) this.stride += Math.abs(this.x - before) / 10;
    const crouch = this.support === 0 && this.keys.has("s") && !moving;
    const motion =
      this.support < 0
        ? "flight"
        : crouch
          ? "crouch"
          : moving
            ? "walking"
            : this.landing > 0
              ? "land"
              : "rest";
    const squash = crouch
      ? 0.77
      : this.support < 0
        ? 1.05
        : 1 - 0.14 * Math.sin((Math.PI * Math.max(0, this.landing)) / 0.15);
    return {
      axis,
      motion,
      squash,
      bob: motion === "walking" ? Math.abs(Math.sin(Math.PI * this.stride)) * 0.8 : 0,
      active: this.support < 0 || this.landing > 0 || this.vx !== target || moving || this.jumpBuffer > 0,
    } as const;
  }
}
