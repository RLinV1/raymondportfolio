import { useState } from "react";
import { FiCheck, FiCode, FiTrendingUp, FiBriefcase } from "react-icons/fi";

export const hasDemo = (title: string) => ["HireLoop", "HireCode", "Plutus"].includes(title);

function HireLoop() {
  const roles = [
    ["Frontend engineer", "TypeScript", "React", "GraphQL"],
    ["Backend engineer", "Go", "PostgreSQL", "Docker"],
    ["Full-stack engineer", "React", "TypeScript", "Python", "Docker"],
  ];
  const [skills, setSkills] = useState(["React", "TypeScript", "Python"]);
  const toggle = (skill: string) => setSkills(old => old.includes(skill) ? old.filter(s => s !== skill) : [...old, skill]);
  const matches = roles.map(([role, ...reqs]) => ({
    role, reqs, score: Math.round(100 * reqs.filter(s => skills.includes(s)).length / reqs.length),
  })).sort((a, b) => b.score - a.score);
  return <>
    <h2>Find your next role</h2>
    <p>Choose skills to rank these sample jobs.</p>
    <div className="demo-chips">
      {Array.from(new Set(roles.flatMap(r => r.slice(1)))).map(s => (
        <button key={s} aria-pressed={skills.includes(s)} onClick={() => toggle(s)}>
          {skills.includes(s) && <FiCheck />}{s}
        </button>
      ))}
    </div>
    <div aria-live="polite">{matches.map(({role, reqs, score}) =>
      <div className="match-row" key={role}>
        <strong>{role}</strong><b>{score}%</b>
        <small>{reqs.join(" · ")}</small>
        <div><span style={{ width: score + "%" }} /></div>
      </div>
    )}</div>
  </>;
}

function HireCode() {
  const [op, setOp] = useState(">");
  const [tested, setTested] = useState(false);
  const tests = [49, 50, 51];
  return <>
    <h2>Shipping threshold</h2>
    <p>Shipping is free for orders of $50 or more. Choose the comparison that passes all three tests.</p>
    <pre>function freeShipping(total) {"{"}{"\n"}  return total <b>{op}</b> 50;{"\n"}{"}"}</pre>
    <div className="demo-chips">
      {[">", ">=", "==="].map(token => <button key={token} aria-pressed={op === token}
        onClick={() => { setOp(token); setTested(false); }}>{token}</button>)}
      <button className="run-code" onClick={() => setTested(true)}>Run tests</button>
    </div>
    <div role="status">{tested && tests.map(n => {
      const pass = (op === ">" ? n > 50 : op === ">=" ? n >= 50 : n === 50) === (n >= 50);
      return <p key={n} className="test-result" style={{color: pass ? "#88e5ba" : "#ff9f99"}}>
        {pass ? "Passed" : "Failed"} · ${n} order
      </p>;
    })}</div>
  </>;
}

function Plutus() {
  const [range, setRange] = useState(1);
  const [selected, setSelected] = useState(9);
  const series = [
    [94, 96, 91, 99, 103, 102, 98, 104, 102, 106],
    [92, 98, 117, 109, 115, 101, 110, 121, 114, 119],
    [76, 92, 85, 98, 81, 103, 111, 92, 108, 119],
  ][range];
  const point = (i: number) => 163 - (series[i] - 70) * 2.9;
  return <>
    <h2>Market explorer</h2>
    <p>Fictional stock · Select a range and inspect a price.</p>
    <div className="demo-chips">{["Day", "Month", "Year"].map((label, i) =>
      <button aria-pressed={i === range} key={label} onClick={() => setRange(i)}>{label}</button>)}</div>
    <strong className="quote">DEMO · ${series[selected]}.00</strong>
    <svg viewBox="0 0 312 174" aria-hidden="true">
      {[25, 65, 105, 145].map(y => <path key={y} d={`M6 ${y}h300`} stroke="#3c3731" />)}
      <polyline points={series.map((_, i) => `${6 + i * 300 / 9},${point(i)}`).join(" ")}
        fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx={6 + selected * 300 / 9} cy={point(selected)} r="5" fill="currentColor" />
    </svg>
    <input className="w-full" type="range" aria-label="Sample price point" aria-valuetext={`$${series[selected]}`}
      min={0} max={9} value={selected} onChange={e => setSelected(Number(e.target.value))} />
  </>;
}

export function Demo({ title }: { title: string }) {
  return <div className="sample-app" data-app={title}>
    <section>
      <header>
        {title === "HireLoop" ? <FiBriefcase /> : title === "HireCode" ? <FiCode /> : <FiTrendingUp />}
        {title}<small>Sample demo</small>
      </header>
      {title === "HireLoop" ? <HireLoop /> : title === "HireCode" ? <HireCode /> : <Plutus />}
    </section>
  </div>;
}
