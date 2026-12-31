import { useState } from "react";

const colors = ["#86e9dc", "#a9b8ff", "#fbc277", "#ff98ab"];
const names = ["A", "B", "C", "D"];
const slots = [0, 8, 16, 20];
const count = 24;
function xy(slot: number, r = 98) {
  const a = (slot * 2 * Math.PI) / count;
  return [180 + Math.sin(a) * r, 132 - Math.cos(a) * r];
}
// A small illustrative hash space. Each record goes to the next clockwise shard.
const tokens = Array.from({ length: count }, (_, i) => ((7 * i + 3) % count) + 0.5);
function owner(hash: number, size: number) {
  const index = slots.findIndex((s, i) => i < size && s >= hash);
  return index === -1 ? 0 : index;
}
function arc(from: number, to: number, r = 98) {
  return "M" + xy(from, r).join(" ") + " A" + r + " " + r + " 0 0 1 " + xy(to, r).join(" ");
}
export function ShardLab() {
  const [size, setSize] = useState(3);
  const [key, setKey] = useState(2);
  const [changed, setChanged] = useState(false);
  const token = tokens[key];
  const dest = owner(token, size);
  const moved = tokens.filter((t) => owner(t, 3) !== owner(t, 4));
  const route = arc(token, slots[dest], 97);
  const transferring = arc(20, 24, 98);
  return (
    <>
      <svg
        key={size + "-" + key + "-" + changed}
        className="shard-ring"
        viewBox="0 -18 360 266"
        role="img"
        aria-label="Hash ring with records assigned clockwise to shards"
      >
        <defs>
          <path id="transfer" d={transferring} />
        </defs>
        {slots.slice(0, size).map((end, i) => (
          <path
            key={i}
            d={arc(slots[(i + size - 1) % size], end)}
            fill="none"
            stroke={colors[i]}
            strokeWidth="3"
            opacity=".55"
          />
        ))}
        {tokens.map((t, i) => (
          <circle
            key={i}
            cx={xy(t)[0]}
            cy={xy(t)[1]}
            r={!changed && i === key ? 7 : 4.5}
            fill={colors[owner(t, size)]}
            stroke={!changed && i === key ? "#fff" : "#11233d"}
            strokeWidth="1.8"
          />
        ))}
        {slots.slice(0, size).map((slot, i) => {
          const [x, y] = xy(slot, i === 0 ? 127 : 141);
          const [sx, sy] = xy(slot);
          return (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <line x2={sx - x} y2={sy - y} stroke={colors[i]} strokeWidth="2" />
              <rect x={sx - x - 5} y={sy - y - 5} width="10" height="10" fill={colors[i]} />
              <rect
                x="-26"
                y="-15"
                width="52"
                height="30"
                rx="8"
                fill="#102037"
                stroke={colors[i]}
                strokeWidth="1.4"
              />
              <text x="0" y="5" fontSize="14" fontWeight="bold" fill={colors[i]} textAnchor="middle">
                {names[i]} · {tokens.filter((t) => owner(t, size) === i).length}
              </text>
            </g>
          );
        })}
        <g textAnchor="middle">
          <text x="180" y="117" fontSize="13" fill="#adc8df">
            {changed ? "Records moved" : "Record " + (key + 1)}
          </text>
          <text x="180" y="144" fontSize="22" fontWeight="bold" fill={changed ? "#fff" : colors[dest]}>
            {changed ? moved.length + " / " + count : "Shard " + names[dest]}
          </text>
          <text x="180" y="163" fontSize="12" fill="#adc8df">
            {changed ? (size === 4 ? "A → D" : "D → A") : "Hash " + token}
          </text>
        </g>
        <g className="ring-motion">
          {changed ? (
            moved.map((v, i) => (
              <circle key={v} r="5.5" fill="#fff2c9" opacity="0">
                <animate attributeName="opacity" values="0;1;1;0" dur="1s" begin={i * 0.15 + "s"} />
                <animateMotion
                  dur="1s"
                  begin={i * 0.15 + "s"}
                  keyPoints={size === 4 ? "1;0" : "0;1"}
                  keyTimes="0;1"
                  calcMode="linear"
                >
                  <mpath href="#transfer" />
                </animateMotion>
              </circle>
            ))
          ) : (
            <circle r="6" fill="white">
              <animateMotion path={route} dur="1.7s" repeatCount="2" fill="freeze" />
            </circle>
          )}
        </g>
      </svg>
      <div className="lab-actions">
        <button
          onClick={() => {
            setChanged(false);
            setKey((key + 1) % count);
          }}
        >
          Next record
        </button>
        <button
          onClick={() => {
            setChanged(true);
            setSize(size === 3 ? 4 : 3);
          }}
        >
          {size === 3 ? "Add" : "Remove"} shard D
        </button>
      </div>
      <p className="lab-result" role="status">
        {changed
          ? moved.length + " records moved. " + (count - moved.length) + " stayed put."
          : "Record " + (key + 1) + " goes clockwise to " + names[dest] + "."}
      </p>
    </>
  );
}
