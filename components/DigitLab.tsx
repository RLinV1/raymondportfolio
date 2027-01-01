import { useEffect, useMemo, useRef, useState } from "react";
import { infer, pad as desktopPad, phonePad, phoneQuery, type ControlProps } from "./labState";
import { samples } from "./digits.json";

type Point = [number, number];

function rasterize(strokes: Point[][]) {
  const points = strokes.flat();
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  if (Math.max(w, h) < 8) return null;
  const grid = document.createElement("canvas");
  grid.width = grid.height = 64;
  const ctx = grid.getContext("2d")!;
  // Training samples are upright. Fit wide loops to that shape without widening narrow ones.
  const scale = 54 / Math.max(h, w * 0.6);
  const scaleX = Math.min(scale, 40 / Math.max(w, 1));
  ctx.lineWidth = 9;
  ctx.lineCap = ctx.lineJoin = "round";
  strokes.forEach((line) => {
    ctx.beginPath();
    line.forEach(([x, y]) => ctx.lineTo(32 + (x - x0 - w / 2) * scaleX, 32 + (y - y0 - h / 2) * scale));
    ctx.stroke();
  });
  const pixels = ctx.getImageData(0, 0, 64, 64).data;
  const input = Array<number>(64).fill(0);
  for (let i = 0; i < 4096; i++) {
    input[Math.floor(i / 512) * 8 + Math.floor((i % 64) / 8)] += pixels[4 * i + 3] / (255 * 64);
  }
  return input;
}

export function DigitLab({ show }: ControlProps) {
  const [surface, setSurface] = useState(desktopPad);
  useEffect(() => {
    const mobile = matchMedia(phoneQuery);
    const resize = () => setSurface(mobile.matches ? phonePad : desktopPad);
    resize();
    mobile.addEventListener("change", resize);
    return () => mobile.removeEventListener("change", resize);
  }, []);
  const [sample, setSample] = useState(3);
  const [input, setInput] = useState<number[] | null>(samples[3]);
  const [drawing, setDrawing] = useState(false);
  const pad = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const pointer = useRef<number | null>(null);
  const pending = useRef<ReturnType<typeof setTimeout>>();
  const result = useMemo(() => (input ? infer(input) : null), [input]);
  useEffect(() => {
    show({
      name: "Network",
      pixels: input ?? [],
      hidden: result?.hidden ?? [],
      scores: result?.output ?? [],
      digit: result?.digit ?? -1,
    });
  }, [input, result, show]);
  useEffect(() => () => clearTimeout(pending.current), []);

  function reset(next: number[] | null = null) {
    clearTimeout(pending.current);
    pointer.current = null;
    strokes.current = [];
    pad.current?.getContext("2d")?.clearRect(0, 0, 180, 180);
    setDrawing(false);
    setInput(next);
  }

  function ink(e: React.PointerEvent<HTMLCanvasElement>) {
    if (pointer.current !== e.pointerId) return;
    const canvas = e.currentTarget;
    const box = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d")!;
    const stroke = strokes.current.at(-1)!;
    const clamp = (n: number) => Math.min(180, Math.max(0, n * 180));
    const events = e.nativeEvent.getCoalescedEvents?.();
    ctx.lineWidth = 12;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#96f9ea";
    ctx.beginPath();
    if (stroke.length) ctx.moveTo(...stroke.at(-1)!);
    for (const p of events?.length ? events : [e]) {
      const next: Point = [
        clamp((p.clientX - box.left) / box.width),
        clamp((p.clientY - box.top) / box.height),
      ];
      ctx.lineTo(...next);
      stroke.push(next);
    }
    ctx.stroke();
  }

  function finish(e: React.PointerEvent<HTMLCanvasElement>) {
    if (pointer.current !== e.pointerId) return;
    if (e.type === "pointerup") ink(e);
    pointer.current = null;
    // Keep all pen lifts visible until the drawing is complete, then discard
    // the original paths so the next number starts on an empty grid.
    pending.current = setTimeout(() => reset(rasterize(strokes.current)), 800);
  }

  return (
    <div className="digit-lab">
      <div className="lab-surface" style={{ aspectRatio: "42 / " + surface.height }}>
        <canvas
          ref={pad}
          style={{
            left: ((21 + surface.x - surface.side / 2) / 42) * 100 + "%",
            top: (0.5 - (surface.y + surface.side / 2) / surface.height) * 100 + "%",
            width: (surface.side / 42) * 100 + "%",
          }}
          width="180"
          height="180"
          aria-label="Draw a digit from zero to nine"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || pointer.current !== null) return;
            clearTimeout(pending.current);
            e.currentTarget.setPointerCapture(e.pointerId);
            pointer.current = e.pointerId;
            strokes.current.push([]);
            setInput(null);
            setDrawing(true);
            ink(e);
          }}
          onPointerMove={ink}
          onPointerUp={finish}
          onLostPointerCapture={finish}
          onPointerCancel={() => reset()}
        />
      </div>
      <p className="lab-result" role="status">
        {drawing ? "Drawing…" : result ? "Prediction · " + result.digit : "Draw a digit on the grid"}
      </p>
      <div className="lab-actions">
        <button onClick={() => reset()}>Clear</button>
        <button
          onClick={() => {
            const next = (sample + 7) % 10;
            setSample(next);
            reset(samples[next]);
          }}
        >
          Next sample
        </button>
      </div>
    </div>
  );
}
