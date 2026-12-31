import { useEffect, useRef, useState } from "react";
import { pad as surface, type ControlProps } from "./labState";
import { weights, bias, samples } from "./digits.json";

type Point = [number, number];
function infer(input: number[]) {
  function layer(values: number[], index: number) {
    return weights[index].map((row, i) => row.reduce((sum, w, j) => sum + w * values[j], bias[index][i]));
  }
  const hidden = layer(input, 0).map((x) => Math.max(0, x));
  const logits = layer(hidden, 1);
  const peak = Math.max(...logits);
  const scores = logits.map((v) => Math.exp(v - peak));
  const sum = scores.reduce((a, b) => a + b, 0);
  return { hidden, output: scores.map((s) => s / sum), digit: logits.indexOf(peak) };
}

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
  const scale = 54 / Math.max(w, h);
  ctx.lineWidth = 9;
  ctx.lineCap = ctx.lineJoin = "round";
  strokes.forEach((line) => {
    ctx.beginPath();
    line.forEach(([x, y]) => ctx.lineTo(32 + (x - x0 - w / 2) * scale, 32 + (y - y0 - h / 2) * scale));
    ctx.stroke();
  });
  const pixels = ctx.getImageData(0, 0, 64, 64).data;
  const input = Array<number>(64).fill(0);
  for (let i = 0; i < 4096; i++) {
    input[Math.floor(i / 512) * 8 + Math.floor((i % 64) / 8)] += pixels[4 * i + 3] / (255 * 64);
  }
  return input;
}

function Signals({ input, show }: { input: number[] | null } & ControlProps) {
  const [digit, setDigit] = useState<number | null>(null);
  useEffect(() => {
    if (!input) {
      show({ name: "Network", pixels: [], hidden: [], scores: [], digit: -1 });
      return;
    }
    const { hidden, output, digit } = infer(input);
    show({ name: "Network", pixels: input, hidden, scores: output, digit });
    const id = setTimeout(
      () => setDigit(digit),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1200,
    );
    return () => clearTimeout(id);
  }, [show, input]);
  return (
    <p className="lab-result" role="status">
      {!input ? "Draw a digit on the grid" : digit === null ? "Reading pixels…" : "Prediction · " + digit}
    </p>
  );
}

export function DigitLab({ show }: ControlProps) {
  const [sample, setSample] = useState(3);
  const [input, setInput] = useState<number[] | null>(samples[3]);
  const [version, setVersion] = useState(0);
  const pad = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  function reset() {
    pad.current?.getContext("2d")?.clearRect(0, 0, 180, 180);
    strokes.current = [];
    setInput(null);
  }
  function point(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) * 180) / box.width, ((e.clientY - box.top) * 180) / box.height];
  }
  return (
    <div className="digit-lab">
      <div className="lab-surface">
        <canvas
          ref={pad}
          style={{
            left: ((21 + surface.x - surface.side / 2) / 42) * 100 + "%",
            top: ((14 - surface.side / 2) / 28) * 100 + "%",
            width: (surface.side / 42) * 100 + "%",
          }}
          width="180"
          height="180"
          aria-label="Draw a digit from zero to nine"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            if (!strokes.current.length) pad.current?.getContext("2d")?.clearRect(0, 0, 180, 180);
            strokes.current.push([point(e)]);
            setInput(null);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const ctx = e.currentTarget.getContext("2d")!;
            const stroke = strokes.current.at(-1)!;
            const next = point(e);
            ctx.beginPath();
            ctx.moveTo(...stroke.at(-1)!);
            ctx.lineTo(...next);
            ctx.lineWidth = 12;
            ctx.lineCap = "round";
            ctx.strokeStyle = "#96f9ea";
            ctx.stroke();
            stroke.push(next);
          }}
          onLostPointerCapture={() => {
            const pixels = rasterize(strokes.current);
            if (pixels) pad.current?.getContext("2d")?.clearRect(0, 0, 180, 180);
            setInput(pixels);
            setVersion((v) => v + 1);
          }}
        />
      </div>
      <Signals key={version} input={input} show={show} />
      <div className="lab-actions">
        <button onClick={reset}>Clear</button>
        <button
          onClick={() => {
            const next = (sample + 7) % 10;
            reset();
            setSample(next);
            setInput(samples[next]);
            setVersion((v) => v + 1);
          }}
        >
          Next sample
        </button>
      </div>
    </div>
  );
}
