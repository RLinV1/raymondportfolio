import { useState } from "react";
import { FiBookmark, FiSliders, FiCheck, FiCode, FiTrendingUp, FiBriefcase, FiPlay } from "react-icons/fi";

function HireLoop() {
  const roles = [
    ["Frontend engineer", "TypeScript", "React", "GraphQL"],
    ["Backend engineer", "Go", "PostgreSQL", "Docker"],
    ["Full-stack engineer", "React", "TypeScript", "Python", "Docker"],
    ["Platform engineer", "Docker", "Go", "Python"],
  ];
  const [skills, setSkills] = useState(["React", "TypeScript", "Python"]);
  const [editing, setEditing] = useState(false);
  const [tracker, setTracker] = useState(false);
  const [saved, setSaved] = useState<Record<string, string>>({});
  const toggle = (skill: string) =>
    setSkills((old) => (old.includes(skill) ? old.filter((s) => s !== skill) : [...old, skill]));
  const matches = roles
    .map(([role, ...reqs]) => ({
      role,
      reqs,
      score: Math.round((100 * reqs.filter((s) => skills.includes(s)).length) / reqs.length),
    }))
    .sort((a, b) => b.score - a.score);
  const count = Object.keys(saved).length;
  return (
    <div className="hireloop">
      <div className="hire-tabs">
        <button aria-pressed={!tracker} onClick={() => setTracker(false)}>
          Matches
        </button>
        <button aria-pressed={tracker} onClick={() => setTracker(true)}>
          Tracker ({count})
        </button>
      </div>
      {tracker ? (
        <>
          <h2>My applications</h2>
          {!count && <p>Bookmark a match to track it here.</p>}
          {Object.entries(saved).map(([role, stage]) => (
            <div className="job-row" key={role}>
              <div>
                <strong>{role}</strong>
                <select
                  aria-label={role + " stage"}
                  value={stage}
                  onChange={(e) => setSaved({ ...saved, [role]: e.target.value })}
                >
                  {["Saved", "Applied", "Interview", "Offer"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() =>
                  setSaved(Object.fromEntries(Object.entries(saved).filter(([key]) => key !== role)))
                }
                aria-label={"Remove " + role}
              >
                Remove
              </button>
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="job-heading">
            <h2>Top matches</h2>
            <button aria-expanded={editing} onClick={() => setEditing(!editing)}>
              <FiSliders /> {editing ? "Done" : "Skills (" + skills.length + ")"}
            </button>
          </div>
          {editing && (
            <div className="demo-chips">
              {Array.from(new Set(roles.flatMap((r) => r.slice(1)))).map((s) => (
                <button key={s} aria-pressed={skills.includes(s)} onClick={() => toggle(s)}>
                  {skills.includes(s) && <FiCheck />}
                  {s}
                </button>
              ))}
            </div>
          )}
          {matches.map(({ role, reqs, score }) => (
            <div className="job-row" key={role}>
              <div>
                <strong>{role}</strong>
                <small>{reqs.join(" · ")}</small>
              </div>
              <b>{score}%</b>
              <button
                className="bookmark"
                aria-label={(saved[role] ? "View in tracker" : "Save job") + " · " + role}
                title={saved[role] ? "View in tracker" : "Save job"}
                onClick={() => (saved[role] ? setTracker(true) : setSaved({ ...saved, [role]: "Saved" }))}
              >
                <FiBookmark fill={saved[role] ? "currentColor" : "none"} />
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function HireCode() {
  const tasks = [
    [
      "Shipping threshold",
      "Shipping is free for orders of $50 or more.",
      "freeShipping",
      "total",
      ">=",
      "50",
    ],
    [
      "Capacity",
      "Admit another guest only if fewer than 20 seats are taken.",
      "canEnter",
      "taken",
      "<",
      "20",
    ],
    ["Exact change", "Accept exactly 12 tokens.", "canPay", "tokens", "===", "12"],
  ];
  const [index, setIndex] = useState(0);
  const [label, question, fn, arg, expected, limit] = tasks[index];
  const [op, setOp] = useState(">");
  const [value, setValue] = useState(limit);
  const [tested, setTested] = useState(false);
  const [hint, setHint] = useState(false);
  const compare = (a: number, symbol: string, b: number) => {
    switch (symbol) {
      case ">":
        return a > b;
      case ">=":
        return a >= b;
      case "<":
        return a < b;
      case "<=":
        return a <= b;
      default:
        return a === b;
    }
  };
  const tests = [-1, 0, 1].map((n) => n + Number(limit));
  const passes = (n: number) => compare(n, op, Number(value)) === compare(n, expected, Number(limit));
  return (
    <>
      <div className="demo-chips">
        {tasks.map(([title], i) => (
          <button
            key={title}
            aria-pressed={index === i}
            onClick={() => {
              setIndex(i);
              setOp(">");
              setValue(tasks[i][5]);
              setTested(false);
              setHint(false);
            }}
          >
            Task {i + 1}
          </button>
        ))}
      </div>
      <h2>{label}</h2>
      <p>{question} Edit the return condition.</p>
      <div className="sample-editor">
        function {fn}({arg}) {"{"}
        <br />
        &nbsp;return {arg} <b>{op}</b>{" "}
        <input
          aria-label="Threshold"
          type="number"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setTested(false);
          }}
        />
        ;<br />
        {"}"}
      </div>
      <div className="demo-chips">
        {[">", ">=", "===", "<=", "<"].map((token) => (
          <button
            key={token}
            aria-pressed={op === token}
            onClick={() => {
              setOp(token);
              setTested(false);
            }}
          >
            {token}
          </button>
        ))}
        <button onClick={() => setHint((v) => !v)}>Hint</button>
        <button className="run-code" disabled={!value} onClick={() => setTested(true)}>
          Run tests
        </button>
      </div>
      {hint && (
        <p>
          At {arg} = {limit}, the function should return {String(expected !== "<")}. Check the values on both
          sides too.
        </p>
      )}
      <div role="status">
        {tested && (
          <>
            <b>{tests.filter(passes).length} / 3 passed</b>
            {tests.map((n) => (
              <p key={n} className="test-result" style={{ color: passes(n) ? "#88e5ba" : "#ff9f99" }}>
                {fn}({n}) → {String(compare(n, op, Number(value)))} · {passes(n) ? "Pass" : "Fail"}
              </p>
            ))}
          </>
        )}
      </div>
    </>
  );
}

function Plutus() {
  const [range, setRange] = useState(1);
  const [selected, setSelected] = useState(9);
  const [stock, setStock] = useState(0);
  const [watch, setWatch] = useState<number[]>([]);
  const stocks = ["LUMA", "NOVA", "ORBI"];
  const series = [
    [94, 96, 91, 99, 103, 102, 98, 104, 102, 106],
    [92, 98, 117, 109, 115, 101, 110, 121, 114, 119],
    [76, 92, 85, 98, 81, 103, 111, 92, 108, 119],
  ][range].map((n, i) => n + stock * 14 + Math.round(6 * Math.sin(i * stock)));
  const low = Math.min(...series),
    high = Math.max(...series);
  const point = (i: number) => 153 - ((series[i] - low) * 130) / (high - low);
  return (
    <>
      <div className="demo-chips">
        {stocks.map((s, i) => (
          <button key={s} aria-pressed={stock === i} onClick={() => setStock(i)}>
            {s}
          </button>
        ))}
      </div>
      <strong className="quote">
        {stocks[stock]} · ${series[selected]}.00
      </strong>
      <p>Fictional prices · {Math.round(100 * (series[selected] / series[0] - 1))}% from start</p>
      <div className="demo-chips">
        {["Day", "Month", "Year"].map((label, i) => (
          <button aria-pressed={i === range} key={label} onClick={() => setRange(i)}>
            {label}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 312 174"
        aria-hidden="true"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setSelected(Math.round((9 * (e.clientX - rect.left)) / rect.width));
        }}
      >
        {[25, 65, 105, 145].map((y) => (
          <path key={y} d={`M6 ${y}h300`} stroke="#3c3731" />
        ))}
        <polyline
          points={series.map((_, i) => `${6 + (i * 300) / 9},${point(i)}`).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <circle cx={6 + (selected * 300) / 9} cy={point(selected)} r="5" fill="currentColor" />
      </svg>
      <input
        className="w-full"
        type="range"
        aria-label="Sample price point"
        aria-valuetext={`$${series[selected]}`}
        min={0}
        max={9}
        value={selected}
        onChange={(e) => setSelected(Number(e.target.value))}
      />
      <p>
        Low ${low} · High ${high}
      </p>
      <div className="demo-chips">
        <button
          onClick={() =>
            setWatch(watch.includes(stock) ? watch.filter((i) => i !== stock) : [...watch, stock])
          }
        >
          {watch.includes(stock) ? "Remove from watchlist" : "Add to watchlist"}
        </button>
        {watch.map((i) => (
          <button key={i} onClick={() => setStock(i)}>
            ★ {stocks[i]}
          </button>
        ))}
      </div>
    </>
  );
}

function Workflow({ graph }: { graph: boolean }) {
  const [text, setText] = useState("");
  const [items, setItems] = useState(["Add a project filter", "Test the search form"]);
  const [stages, setStages] = useState<number[]>([0, 1]);
  const [node, setNode] = useState(0);
  const nodes = ["Client", "API", "Scheduler", "Store"];
  const details = [
    "Sends a request to the API.",
    "Checks the request and queues it for the scheduler.",
    "Reads availability and writes the new schedule to storage.",
    "Returns the saved schedule to the client.",
  ];
  if (graph)
    return (
      <>
        <h2>Service explorer</h2>
        <p>Select a service to trace a sample scheduling request.</p>
        <div className="demo-chips">
          {nodes.map((n, i) => (
            <button key={n} aria-pressed={i === node} onClick={() => setNode(i)}>
              {n}
            </button>
          ))}
        </div>
        <h3 className="display text-xl">
          {nodes[node]} → {nodes[(node + 1) % 4]}
        </h3>
        <p className="my-5">{details[node]}</p>
        <button onClick={() => setNode((node + 1) % 4)}>Follow request →</button>
      </>
    );
  return (
    <>
      <h2>Ticket queue</h2>
      <p>Move a sample task from issue to review.</p>
      <form
        className="demo-chips"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setItems([...items, text.trim()]);
          setStages([...stages, 0]);
          setText("");
        }}
      >
        <input
          placeholder="New ticket"
          aria-label="New ticket"
          maxLength={70}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button>Add</button>
      </form>
      {items.map((item, i) => (
        <div className="match-row" key={i}>
          <strong className="col-span-2 break-words">{item}</strong>
          <small>{["Queued", "Draft ready", "Reviewed", "Merged"][stages[i]]}</small>
          <button onClick={() => setStages(stages.map((s, j) => (i === j ? (s + 1) % 4 : s)))}>
            {["Draft change", "Review", "Merge", "Reopen"][stages[i]]}
          </button>
        </div>
      ))}
    </>
  );
}

function Messages() {
  const [channel, setChannel] = useState("general");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([{ channel: "general", text: "Welcome to the demo server!" }]);
  return (
    <>
      <div className="demo-chips">
        {["general", "engineering"].map((c) => (
          <button key={c} aria-pressed={channel === c} onClick={() => setChannel(c)}>
            # {c}
          </button>
        ))}
      </div>
      <p>Local preview · Messages stay in this demo.</p>
      {messages
        .filter((m) => m.channel === channel)
        .map((m, i) => (
          <p className="mt-3 break-words rounded-lg bg-indigo-100 p-3" key={i}>
            {m.text}
          </p>
        ))}
      <form
        className="demo-chips"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            setMessages([...messages, { channel, text: text.trim() }]);
            setText("");
          }
        }}
      >
        <input
          aria-label="Message"
          placeholder={"Message #" + channel}
          maxLength={240}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button>Send</button>
      </form>
    </>
  );
}

function Arcade({ survive }: { survive: boolean }) {
  const [pos, setPos] = useState(20);
  const [turn, setTurn] = useState(0);
  const hazard = (i: number, t: number) => (i * 7 + t * 3 + 5) % 11 < 2;
  const lost = hazard(pos, turn);
  const won = !lost && (survive ? turn >= 12 : pos === 4);
  function move(i: number) {
    if (
      !won &&
      !lost &&
      Math.abs((i % 5) - (pos % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(pos / 5)) === 1
    ) {
      setPos(i);
      setTurn(turn + 1);
    }
  }
  return (
    <>
      <h2>{survive ? "Survive 12 moves" : "Reach the flag"}</h2>
      <p>Move one square at a time. Red squares are unsafe on your next move.</p>
      <div className="demo-game">
        {Array.from({ length: 25 }, (_, i) => (
          <button
            key={i}
            onClick={() => move(i)}
            aria-label={"Square " + (i + 1)}
            style={{ background: i === pos ? "#7dd3fc" : hazard(i, turn + 1) ? "#fda4af" : undefined }}
          >
            {i === pos ? "◆" : !survive && i === 4 ? "⚑" : hazard(i, turn + 1) ? "×" : "·"}
          </button>
        ))}
      </div>
      <p role="status">{lost ? "Hit!" : won ? "You made it!" : "Moves · " + turn}</p>
      <button
        className="mt-3"
        onClick={() => {
          setPos(20);
          setTurn(0);
        }}
      >
        Restart
      </button>
    </>
  );
}

export function Demo({ title }: { title: string }) {
  return (
    <div className="sample-app" data-app={title}>
      <section>
        <header>
          {title === "HireLoop" ? (
            <FiBriefcase />
          ) : title === "HireCode" ? (
            <FiCode />
          ) : title === "Plutus" ? (
            <FiTrendingUp />
          ) : (
            <FiPlay />
          )}
          {title}
          <small>Demo</small>
        </header>
        {title === "HireLoop" ? (
          <HireLoop />
        ) : title === "HireCode" ? (
          <HireCode />
        ) : title === "Plutus" ? (
          <Plutus />
        ) : title === "Discord Messaging Platform" ? (
          <Messages />
        ) : title === "Flow" || title === "swiftctl-graph" ? (
          <Workflow graph={title !== "Flow"} />
        ) : (
          <Arcade survive={title === "Survive the Infected"} />
        )}
      </section>
    </div>
  );
}
