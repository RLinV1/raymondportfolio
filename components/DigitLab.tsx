import { useEffect, useRef, useState } from "react";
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

function Signals({ input }: { input: number[] }) {
  const { hidden, output, digit } = infer(input);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const id = setTimeout(
      () => setDone(true),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100,
    );
    return () => clearTimeout(id);
  }, []);
  const peak = Math.max(...hidden, 1);
  return (
    <>
      <svg
        className="digit-signals"
        viewBox="0 0 324 238"
        aria-label="Pixel grid, hidden units and digit scores"
        role="img"
      >
        <g fontSize="11" textAnchor="middle" fill="#b0c8e0">
          <text x="44" y="13">
            Pixels
          </text>
          <text x="154" y="13">
            Hidden
          </text>
          <text x="283" y="13">
            Scores
          </text>
        </g>
        {input.map((v, i) => (
          <rect
            key={i}
            x={5 + (i % 8) * 10}
            y={89 + Math.floor(i / 8) * 10}
            width="9"
            height="9"
            rx="1"
            fill="#80f4eb"
            opacity={0.09 + 0.91 * v}
          />
        ))}
        {hidden.map((v, i) => {
          const y = 31 + i * 13,
            strength = v / peak;
          return (
            <g key={i}>
              <line
                x1="87"
                y1={94 + (i % 8) * 10}
                x2="154"
                y2={y}
                stroke="#74e9fb"
                opacity={0.12 + 0.85 * strength}
                className="signal-in"
                pathLength="1"
              />
              {output.map((_, j) => (
                <line
                  key={j}
                  x1="154"
                  y1={y}
                  x2="259"
                  y2={33 + j * 21.5}
                  stroke={j === digit ? "#fdc073" : "#89a8ce"}
                  opacity={j === digit && weights[1][j][i] > 0 ? 0.12 + 0.88 * strength : 0.065}
                  className="signal-out"
                  pathLength="1"
                />
              ))}
            </g>
          );
        })}
        {hidden.map((v, i) => (
          <g key={i}>
            <circle cx="154" cy={31 + i * 13} r="5" fill="#253956" stroke="#637895" />
            <circle
              cx="154"
              cy={31 + i * 13}
              r={3 + (v / peak) * 3}
              fill="#7ffbe0"
              opacity={v / peak}
              className="signal-node"
            />
          </g>
        ))}
        {output.map((v, j) => (
          <g
            key={j}
            transform={"translate(259 " + (33 + j * 21.5) + ")"}
            fill={done && j === digit ? "#ffd194" : "#b9c9e0"}
          >
            <circle r="8.8" fill={done && j === digit ? "#ffb761" : "#293d59"} />
            <text textAnchor="middle" fontSize="12" y="4" fill={done && j === digit ? "#172438" : "white"}>
              {j}
            </text>
            <text x="16" y="4" fontSize="11">
              {done ? Math.round(100 * v) + "%" : "…"}
            </text>
          </g>
        ))}
      </svg>
      <div className="lab-result" role="status">
        {done ? "Prediction · " + digit : "Reading pixels…"}
      </div>
    </>
  );
}

export function DigitLab() {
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
      <div className="digit-layout">
        <div>
          <canvas
            ref={pad}
            width="180"
            height="180"
            aria-label="Draw a digit from zero to nine"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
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
              setInput(rasterize(strokes.current));
              setVersion((v) => v + 1);
            }}
          />
          <p>Draw one digit</p>
        </div>
        <div>{input ? <Signals key={version} input={input} /> : <p>Draw on the pad or try a sample.</p>}</div>
      </div>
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
