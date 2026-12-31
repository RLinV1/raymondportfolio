import { useState, useEffect } from "react";
import { slots, tokens, owner, count, movingTokens, type ControlProps } from "./labState";

export function ShardLab({ show }: ControlProps) {
  const [size, setSize] = useState(3);
  const [key, setKey] = useState(2);
  const [changed, setChanged] = useState(false);
  useEffect(() => show({ name: "Database", size, record: key, moving: changed }), [show, size, key, changed]);
  const dest = owner(tokens[key], size);
  return (
    <>
      <p className="lab-result" role="status">
        {changed
          ? movingTokens.length + " moved · " + (count - movingTokens.length) + " stayed put"
          : "Record " + (key + 1) + " → Shard " + "ABCD"[dest]}
      </p>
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
            setSize(size === 3 ? slots.length : 3);
          }}
        >
          {size === 3 ? "Add" : "Remove"} shard D
        </button>
      </div>
    </>
  );
}
