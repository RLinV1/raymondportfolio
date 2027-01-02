"use client";

import { useRef, useState } from "react";
import { FiCheck, FiCode, FiFile, FiPlay, FiSearch, FiStar } from "react-icons/fi";
import "./terminals.css";

const symbols = [
  {
    ticker: "AAPL",
    name: "Apple Inc.",
    sector: "Technology · Consumer Electronics",
    start: 208,
    end: 283.78,
    seed: 1,
  },
  {
    ticker: "LUMA",
    name: "Luma Systems",
    sector: "Technology · Semiconductors",
    start: 96,
    end: 119.24,
    seed: 3,
  },
  { ticker: "NOVA", name: "Nova Energy", sector: "Energy · Renewables", start: 110, end: 127.65, seed: 7 },
  {
    ticker: "ORBI",
    name: "Orbi Networks",
    sector: "Communications · Infrastructure",
    start: 149,
    end: 142.21,
    seed: 11,
  },
  {
    ticker: "MSFT",
    name: "Microsoft Corp.",
    sector: "Technology · Software",
    start: 324,
    end: 372.97,
    seed: 19,
  },
];

const periods = [
  { label: "1D", name: "Day", days: 0, multiplier: 0.06 },
  { label: "1W", name: "Week", days: 7, multiplier: 0.13 },
  { label: "1M", name: "Month", days: 30, multiplier: 0.22 },
  { label: "6M", name: "Six months", days: 182, multiplier: 0.56 },
  { label: "1Y", name: "Year", days: 365, multiplier: 1 },
  { label: "5Y", name: "Five years", days: 1826, multiplier: 1.75 },
];

const candleCount = 68;
const timeLabel = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const yearLabel = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
const money = (price: number) => "$" + price.toFixed(2);

function makePrices(stock: (typeof symbols)[number], period: (typeof periods)[number]) {
  const base = [
    0.0, -0.08, 0.25, 0.18, 0.57, 0.49, 0.76, 1.02, 0.84, 0.92, 0.57, 0.81, 0.55, 0.5, 0.79, 0.77, 1.36, 1.17,
    1.27, 1,
  ];
  const span = (stock.end - stock.start) * period.multiplier;
  return Array.from({ length: candleCount }, (_, index) => {
    const progress = index / (candleCount - 1);
    const position = progress * (base.length - 1);
    const left = Math.min(Math.floor(position), base.length - 2);
    const volatility = stock.end * 0.015 * Math.sqrt(period.multiplier);
    const noise = Math.sin(index * 2.8 + stock.seed) * volatility * 0.55;
    const close =
      index === candleCount - 1
        ? stock.end
        : stock.end + span * (base[left] + (base[left + 1] - base[left]) * (position - left) - 1) + noise;
    const open = close + Math.sin(index * 1.34 + stock.seed) * volatility;
    const high = Math.max(open, close) + (0.28 + 0.58 * Math.abs(Math.sin(index * 9))) * volatility;
    const low = Math.min(open, close) - (0.26 + 0.7 * Math.abs(Math.cos(index * 7))) * volatility;
    const volume = 15 + Math.abs(Math.sin(index * 292 + stock.seed)) * 38 + (index % 17 === 0 ? 38 : 0);
    const date =
      Date.UTC(2026, 5, 26, 16) - (period.days ? period.days * 864e5 : 6.5 * 36e5) * (1 - progress);
    return { open, close, high, low, volume, date };
  });
}

export function Plutus() {
  const [active, setActive] = useState(0);
  const [range, setRange] = useState(4);
  const [cursor, setCursor] = useState(candleCount - 1);
  const [watchlist, setWatchlist] = useState<number[]>([]);
  const [view, setView] = useState<"research" | "watchlist">("research");
  const [query, setQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const stock = symbols[active];
  const period = periods[range];
  const prices = makePrices(stock, period);
  const selected = prices[cursor];
  const change = 100 * (selected.close / prices[0].close - 1);
  const low = Math.min(...prices.map((price) => price.low));
  const high = Math.max(...prices.map((price) => price.high));
  const floor = low - (high - low) * 0.08;
  const ceiling = high + (high - low) * 0.08;
  const ticks = Array.from({ length: 5 }, (_, i) => ceiling - (i * (ceiling - floor)) / 4);
  const x = (i: number) => (i + 0.5) * (680 / candleCount);
  const y = (price: number) => (139 * (ceiling - price)) / (ceiling - floor);
  const timeFormat = !period.days ? timeLabel : period.days <= 182 ? dateLabel : yearLabel;
  const saved = watchlist.includes(active);

  function selectStock(index: number) {
    setActive(index);
    setCursor(candleCount - 1);
  }

  function search() {
    const text = query.trim().toLowerCase();
    if (!text) return;
    const result = symbols.findIndex(
      ({ ticker, name }) => ticker.toLowerCase() === text || name.toLowerCase().includes(text),
    );
    if (result < 0) {
      setSearchStatus("No matching ticker");
      return;
    }
    selectStock(result);
    setQuery("");
    setSearchStatus("");
    setView("research");
  }

  return (
    <section className="pl-terminal" aria-label="Plutus research terminal">
      <header className="pl-toolbar">
        <strong className="pl-wordmark">Plutus</strong>
        <div className="pl-views" aria-label="Research views">
          <button type="button" aria-pressed={view === "research"} onClick={() => setView("research")}>
            Research
          </button>
          <button type="button" aria-pressed={view === "watchlist"} onClick={() => setView("watchlist")}>
            Watchlist{watchlist.length > 0 ? " · " + watchlist.length : ""}
          </button>
        </div>
        <form
          className="pl-search"
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
        >
          <button type="submit" aria-label="Find ticker">
            <FiSearch />
          </button>
          <input
            aria-label="Search ticker"
            placeholder="Search ticker"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchStatus("");
            }}
          />
          {searchStatus && <output role="status">{searchStatus}</output>}
        </form>
      </header>
      <div className="pl-tape" aria-label="Sample tickers">
        {symbols.map(({ ticker, end, start }, index) => (
          <button
            key={ticker}
            type="button"
            aria-pressed={index === active}
            onClick={() => selectStock(index)}
          >
            <strong>{ticker}</strong>
            <span>{money(end)}</span>
            <span className={end >= start ? "pl-up" : "pl-down"}>{end >= start ? "▴" : "▾"}</span>
          </button>
        ))}
      </div>
      <div className="pl-body">
        <aside className="pl-sidebar">
          <section className="pl-panel pl-quote">
            <header className="pl-panel-heading">
              <h3>{view === "watchlist" ? "Watchlist" : "Quote · " + stock.ticker}</h3>
              <button
                className="pl-star"
                type="button"
                aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
                aria-pressed={saved}
                title={saved ? "Remove from watchlist" : "Add to watchlist"}
                onClick={() =>
                  setWatchlist(saved ? watchlist.filter((index) => index !== active) : [...watchlist, active])
                }
              >
                <FiStar />
              </button>
            </header>
            {view === "watchlist" ? (
              watchlist.length > 0 ? (
                <div className="pl-watch">
                  {watchlist.map((index) => (
                    <button
                      key={index}
                      type="button"
                      aria-pressed={index === active}
                      onClick={() => selectStock(index)}
                    >
                      <span>{symbols[index].ticker}</span>
                      <span>{money(symbols[index].end)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="pl-empty">Star a quote to add it here.</p>
              )
            ) : (
              <div className="pl-quote-content">
                <strong>{stock.name}</strong>
                <p>{stock.sector}</p>
                <b className="pl-quote-price">{money(selected.close)}</b>
                <span className={change >= 0 ? "pl-up" : "pl-down"}>
                  {change >= 0 ? "▴ +" : "▾ "}
                  {change.toFixed(2)}% in view
                </span>
                <dl className="pl-metrics">
                  <div>
                    <dt>Open</dt>
                    <dd>{money(selected.open)}</dd>
                  </div>
                  <div>
                    <dt>Volume</dt>
                    <dd>{selected.volume.toFixed(1)}M</dd>
                  </div>
                  <div>
                    <dt>Low</dt>
                    <dd>{money(low)}</dd>
                  </div>
                  <div>
                    <dt>High</dt>
                    <dd>{money(high)}</dd>
                  </div>
                </dl>
              </div>
            )}
          </section>
          <section className="pl-panel pl-profile">
            <header className="pl-panel-heading">
              <h3>Profile</h3>
            </header>
            <p>
              {stock.name} is listed in the sample {stock.sector.split(" · ")[1].toLowerCase()} sector.
            </p>
          </section>
        </aside>
        <div className="pl-main">
          <section className="pl-panel pl-chart-panel">
            <header className="pl-panel-heading">
              <h3>Price · {stock.ticker}</h3>
              <div className="pl-ranges" aria-label="Price range">
                {periods.map(({ label, name }, index) => (
                  <button
                    type="button"
                    key={label}
                    aria-label={name}
                    aria-pressed={range === index}
                    onClick={() => {
                      setRange(index);
                      setCursor(candleCount - 1);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </header>
            <div className="pl-chart-meta">
              <span>{timeFormat.format(selected.date)}</span>
              <span>O {selected.open.toFixed(2)}</span>
              <span>H {selected.high.toFixed(2)}</span>
              <span>L {selected.low.toFixed(2)}</span>
              <strong className={selected.close >= selected.open ? "pl-up" : "pl-down"}>
                C {selected.close.toFixed(2)}
              </strong>
            </div>
            <div className="pl-plot">
              <svg
                aria-hidden="true"
                viewBox="0 0 680 160"
                preserveAspectRatio="none"
                onPointerMove={(event) => {
                  if (event.pointerType === "touch") return;
                  const bounds = event.currentTarget.getBoundingClientRect();
                  setCursor(
                    Math.max(
                      0,
                      Math.min(
                        candleCount - 1,
                        Math.floor((candleCount * (event.clientX - bounds.left)) / bounds.width),
                      ),
                    ),
                  );
                }}
              >
                <path
                  d={ticks.map((tick) => "M0 " + y(tick) + "H680").join(" ") + " M0 160H680"}
                  className="pl-gridlines"
                />
                <path
                  d={[136, 272, 408, 544].map((mark) => "M" + mark + " 0V160").join(" ")}
                  className="pl-gridlines"
                />
                {prices.map((price, i) => (
                  <g key={i} className={price.close >= price.open ? "pl-up" : "pl-down"}>
                    <rect
                      x={x(i) - 3.3}
                      y={159 - 0.24 * price.volume}
                      width="6.6"
                      height={0.24 * price.volume}
                      className="pl-volume"
                    />
                    <path d={"M" + x(i) + " " + y(price.high) + "V" + y(price.low)} className="pl-wick" />
                    <rect
                      x={x(i) - 2.6}
                      y={Math.min(y(price.open), y(price.close))}
                      width="5.2"
                      height={Math.max(1, Math.abs(y(price.open) - y(price.close)))}
                    />
                  </g>
                ))}
                {[11, 24].map((window, j) => (
                  <polyline
                    key={window}
                    className={"pl-average pl-average-" + j}
                    points={prices
                      .slice(window - 1)
                      .map((_, i) => {
                        const average =
                          prices.slice(i, i + window).reduce((sum, price) => sum + price.close, 0) / window;
                        return x(i + window - 1) + "," + y(average);
                      })
                      .join(" ")}
                  />
                ))}
                <path
                  d={"M" + x(cursor) + " 0V160 M0 " + y(selected.close) + "H680"}
                  className="pl-crosshair"
                />
                <circle cx={x(cursor)} cy={y(selected.close)} r="2.3" className="pl-point" />
              </svg>
              <div className="pl-axis" aria-hidden="true">
                {ticks.map((tick) => (
                  <span key={tick}>{tick.toFixed(2)}</span>
                ))}
              </div>
            </div>
            <div className="pl-chart-time" aria-hidden="true">
              {[0, 17, 34, 51, 67].map((i) => (
                <span key={i}>{timeFormat.format(prices[i].date)}</span>
              ))}
            </div>
            <div className="pl-chart-footer">
              <div className="pl-legend">
                <span>— MA 11</span>
                <span>— MA 24</span>
                <span>▮ Volume</span>
              </div>
              <input
                type="range"
                aria-label="Sample price point"
                aria-valuetext={timeFormat.format(selected.date) + ": " + money(selected.close)}
                min="0"
                max={candleCount - 1}
                value={cursor}
                onChange={(event) => setCursor(Number(event.target.value))}
              />
            </div>
          </section>
          <section className="pl-panel pl-headlines">
            <header className="pl-panel-heading">
              <h3>Research notes · {stock.ticker}</h3>
            </header>
            <ul>
              <li>
                <time>06-26</time> {stock.name} sample session closes at {money(stock.end)}
              </li>
              <li>
                <time>06-23</time> {stock.sector.split(" · ")[0]} sector comparison updated
              </li>
            </ul>
          </section>
        </div>
      </div>
      <footer className="pl-status">
        <span>● Sample market data</span>
        <span>Research terminal</span>
      </footer>
    </section>
  );
}

const exercises = [
  {
    label: "Free shipping at the threshold",
    packageName: "checkout",
    file: "shipping.py",
    fn: "shipping_cents",
    arg: "subtotal_cents",
    constant: "FREE_SHIPPING_CENTS",
    target: 5000,
    operator: ">=",
    ticket:
      "Orders of $50.00 or more should ship for free. Orders below $50.00 should still cost $4.99 to ship.",
    hint: "Trace the request from checkout/routes.py to checkout/shipping.py. An order of exactly 5000 cents should return 0.",
  },
  {
    label: "Keep within capacity",
    packageName: "events",
    file: "capacity.py",
    fn: "can_enter",
    arg: "seats_taken",
    constant: "CAPACITY",
    target: 20,
    operator: "<",
    ticket:
      "Admit a new guest only if fewer than 20 seats are taken. A full room cannot admit another guest.",
    hint: "Trace events/routes.py to events/capacity.py. With exactly 20 seats taken, the condition must return False.",
  },
  {
    label: "Check exact change",
    packageName: "register",
    file: "payment.py",
    fn: "can_pay",
    arg: "tokens",
    constant: "PRICE",
    target: 12,
    operator: "==",
    ticket: "Accept payment of exactly 12 tokens. A payment under or over the price must be rejected.",
    hint: "Trace register/routes.py to register/payment.py. Only the value 12 should return True. Python uses == for equality.",
  },
];

type Exercise = (typeof exercises)[number];

function starterCode(exercise: Exercise) {
  const { constant, target, fn, arg } = exercise;
  return [
    constant + " = " + target,
    ...(fn === "shipping_cents" ? ["STANDARD_SHIPPING_CENTS = 499"] : []),
    "",
    "def " + fn + "(" + arg + "):",
    fn === "shipping_cents"
      ? "    return 0 if " + arg + " > " + constant + " else STANDARD_SHIPPING_CENTS"
      : "    return " + arg + " > " + constant,
    "",
  ].join("\n");
}

function testInputs(exercise: Exercise) {
  return exercise.target === 5000
    ? [0, 4999, 5000, 5001, 9999]
    : [0, exercise.target - 1, exercise.target, exercise.target + 1, exercise.target * 2];
}

function compare(left: number, operator: string, right: number) {
  switch (operator) {
    case ">":
      return left > right;
    case ">=":
      return left >= right;
    case "<":
      return left < right;
    case "<=":
      return left <= right;
    case "==":
      return left === right;
    case "!=":
      return left !== right;
    default:
      return false;
  }
}

function expectedResult(exercise: Exercise, input: number) {
  const accepted = compare(input, exercise.operator, exercise.target);
  return exercise.fn === "shipping_cents" ? (accepted ? 0 : 499) : accepted;
}

function pythonValue(value: number | boolean) {
  if (value === true) return "True";
  if (value === false) return "False";
  return String(value);
}

type TestRun =
  | { error: string }
  | { cases: { input: number; result: boolean | number; expected: boolean | number; pass: boolean }[] };

function runExercise(exercise: Exercise, source: string): TestRun {
  const shipping = exercise.fn === "shipping_cents";
  const lines = source
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.replace(/#.*$/, "").trimEnd())
    .filter((line) => line.trim());
  const useShipping = shipping ? 1 : 0;
  const threshold = lines[0]?.match(new RegExp("^" + exercise.constant + "\\s*=\\s*(-?\\d+)$"));
  const fee = shipping ? lines[1]?.match(/^STANDARD_SHIPPING_CENTS\s*=\s*(-?\d+)$/) : undefined;
  const body = lines[2 + useShipping]?.match(
    new RegExp(
      "^\\s+return\\s+" +
        (shipping ? "(0|-?\\d+)\\s+if\\s+" : "") +
        exercise.arg +
        "\\s*(>=|<=|==|!=|>|<)\\s*(" +
        exercise.constant +
        "|-?\\d+)" +
        (shipping ? "\\s+else\\s+(STANDARD_SHIPPING_CENTS|-?\\d+)" : "") +
        "$",
    ),
  );
  if (
    lines.length !== 3 + useShipping ||
    !threshold ||
    (shipping && !fee) ||
    lines[1 + useShipping] !== "def " + exercise.fn + "(" + exercise.arg + "):" ||
    !body
  ) {
    return { error: "Keep the starter function and edit its comparison or numeric values." };
  }
  const operator = body[1 + useShipping];
  const right = body[2 + useShipping];
  const boundary = Number(right === exercise.constant ? threshold[1] : right);
  const trueValue = shipping ? Number(body[1]) : 1;
  const falseValue = shipping ? Number(body[4] === "STANDARD_SHIPPING_CENTS" ? fee?.[1] : body[4]) : 0;
  if (![boundary, trueValue, falseValue].every(Number.isSafeInteger)) {
    return { error: "Enter whole numbers in the supported integer range." };
  }
  return {
    cases: testInputs(exercise).map((input) => {
      const accepted = compare(input, operator, boundary);
      const result = shipping ? (accepted ? trueValue : falseValue) : accepted;
      const expected = expectedResult(exercise, input);
      return { input, result, expected, pass: result === expected };
    }),
  };
}

function highlightCode(source: string) {
  return source
    .split(/(#[^\n]*|\b(?:def|return|if|else|from|import|assert|True|False)\b|\b\d+\b|\b[A-Z_]{3,}\b)/g)
    .map((part, index) => {
      const kind = part.startsWith("#")
        ? "comment"
        : /^\d/.test(part) || /^[A-Z_]+$/.test(part)
          ? "literal"
          : /^(def|return|if|else|from|import|assert|True|False)$/.test(part)
            ? "keyword"
            : undefined;
      return kind ? (
        <span key={index} data-token={kind}>
          {part}
        </span>
      ) : (
        part
      );
    });
}

export function HireCode() {
  const [active, setActive] = useState(0);
  const [drafts, setDrafts] = useState(exercises.map(starterCode));
  const [opened, setOpened] = useState("source");
  const [browse, setBrowse] = useState(false);
  const [guided, setGuided] = useState(false);
  const [ticket, setTicket] = useState(false);
  const [help, setHelp] = useState(false);
  const [run, setRun] = useState<TestRun | null>(null);
  const [lineScroll, setLineScroll] = useState(0);
  const syntax = useRef<HTMLPreElement>(null);
  const task = exercises[active];
  const path = task.packageName + "/" + task.file;
  const source = drafts[active];
  const testName = "test_boundary";
  const files = [
    {
      id: "readme",
      label: "README.md",
      content: "# " + task.label + "\n\n" + task.ticket + "\n\nStart with the boundary tests.",
    },
    {
      id: "route",
      label: task.packageName + "/routes.py",
      content:
        "from ." +
        task.file.replace(/\.py$/, "") +
        " import " +
        task.fn +
        "\n\n" +
        "def handle_request(" +
        task.arg +
        "):\n    return " +
        task.fn +
        "(" +
        task.arg +
        ")\n",
    },
    { id: "source", label: path, content: source },
    {
      id: "test",
      label: "tests/" + testName + ".py",
      content:
        "from " +
        path.replace("/", ".").replace(/\.py$/, "") +
        " import " +
        task.fn +
        "\n\n" +
        "def " +
        testName +
        "():\n" +
        testInputs(task)
          .map(
            (input) =>
              "    assert " + task.fn + "(" + input + ") == " + pythonValue(expectedResult(task, input)),
          )
          .join("\n") +
        "\n",
    },
  ];
  const file = files.find(({ id }) => id === opened) ?? files[2];
  const cases = run && "cases" in run ? run.cases : null;
  const passCount = cases?.filter(({ pass }) => pass).length ?? 0;

  function openFile(id: string) {
    setOpened(id);
    setLineScroll(0);
  }

  function chooseExercise(index: number) {
    if (index !== active) {
      setActive(index);
      openFile("source");
      setRun(null);
      setHelp(false);
    }
    setBrowse(false);
  }

  function changeSource(value: string) {
    setDrafts(drafts.map((draft, index) => (index === active ? value : draft)));
    setRun(null);
  }

  function downloadRevision() {
    const revision = new Blob(
      [JSON.stringify({ exercise: task.label, files: { [path]: source } }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(revision);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = task.file.replace(/\.py$/, "-revision.json");
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="hc-workbench" aria-label="HireCode practice workspace">
      <header className="hc-top">
        <strong className="hc-brand">
          <span>
            <FiCode />
          </span>
          HireCode
        </strong>
        <div className="hc-browse">
          <button type="button" aria-expanded={browse} onClick={() => setBrowse(!browse)}>
            Browse exercises
          </button>
          {browse && (
            <div className="hc-exercises">
              {exercises.map(({ label }, index) => (
                <button
                  type="button"
                  aria-pressed={active === index}
                  key={label}
                  onClick={() => chooseExercise(index)}
                >
                  <span>{label}</span>
                  {active === index && <FiCheck aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>
      <div className="hc-heading">
        <div>
          <p>Python · Bug · Easy</p>
          <h2>{task.label}</h2>
        </div>
        <div className="hc-actions">
          <button type="button" className="hc-download" onClick={downloadRevision}>
            Download JSON
          </button>
          <button type="button" className="hc-run" onClick={() => setRun(runExercise(task, source))}>
            <FiPlay /> Run tests
          </button>
        </div>
      </div>
      <div className="hc-modes">
        <div aria-label="Practice mode">
          <button type="button" aria-pressed={!guided} onClick={() => setGuided(false)}>
            Practice
          </button>
          <button type="button" aria-pressed={guided} onClick={() => setGuided(true)}>
            Guided demo
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            changeSource(starterCode(task));
            openFile("source");
          }}
        >
          Reset files
        </button>
      </div>
      {ticket && (
        <div className="hc-ticket">
          <strong>Ticket</strong> {task.ticket}
        </div>
      )}
      <div className="hc-layout">
        <aside className="hc-tree">
          <header className="hc-bar">
            <strong>Repository</strong>
            <button type="button" aria-expanded={ticket} onClick={() => setTicket(!ticket)}>
              {ticket ? "Close ticket" : "Read ticket"}
            </button>
          </header>
          <div className="hc-files" aria-label="Repository files">
            {files.map(({ id, label }) => (
              <button type="button" key={id} aria-pressed={id === opened} onClick={() => openFile(id)}>
                <FiFile aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </aside>
        <div className="hc-center">
          <header className="hc-bar hc-tab">
            <strong>{file.label}</strong>
            <span>
              {opened === "source"
                ? source === starterCode(task)
                  ? "Starter revision"
                  : "Edited revision"
                : "Read-only"}
            </span>
          </header>
          <div className="hc-editor" key={active + "-" + opened}>
            <div className="hc-lines" aria-hidden="true">
              <div style={{ transform: "translateY(" + -lineScroll + "px)" }}>
                {file.content.split("\n").map((_, index) => (
                  <span key={index}>{index + 1}</span>
                ))}
              </div>
            </div>
            <div className="hc-code">
              <pre
                ref={syntax}
                aria-hidden={opened === "source" ? "true" : undefined}
                aria-label={opened === "source" ? undefined : file.label}
                className={opened === "source" ? "hc-syntax" : undefined}
                tabIndex={opened === "source" ? undefined : 0}
                onScroll={
                  opened === "source" ? undefined : (event) => setLineScroll(event.currentTarget.scrollTop)
                }
              >
                {highlightCode(file.content)}
                {"\n"}
              </pre>
              {opened === "source" && (
                <textarea
                  aria-label={"Edit " + path}
                  value={source}
                  spellCheck={false}
                  autoCapitalize="none"
                  wrap="off"
                  maxLength={3500}
                  onChange={(event) => changeSource(event.target.value)}
                  onScroll={(event) => {
                    setLineScroll(event.currentTarget.scrollTop);
                    if (syntax.current) {
                      syntax.current.scrollTop = event.currentTarget.scrollTop;
                      syntax.current.scrollLeft = event.currentTarget.scrollLeft;
                    }
                  }}
                  onKeyDown={(event) => {
                    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                      event.preventDefault();
                      setRun(runExercise(task, source));
                    }
                  }}
                />
              )}
            </div>
          </div>
          <section className="hc-results">
            <header className="hc-bar">
              <strong>Test results</strong>
              <span data-pass={cases ? passCount === cases.length : undefined}>
                {cases ? passCount + " / " + cases.length + " passed" : run ? "Invalid edit" : "Not run"}
              </span>
            </header>
            <div role="status" className="hc-console">
              {run === null && <p>Run the tests to check the boundary cases.</p>}
              {run && "error" in run && <p className="hc-fail">{run.error}</p>}
              {cases?.map(({ input, result, expected, pass }) => (
                <p key={input}>
                  <b className={pass ? "hc-pass" : "hc-fail"}>{pass ? "PASS" : "FAIL"}</b> {task.fn}({input})
                  → {pythonValue(result)}
                  {!pass && " (expected " + pythonValue(expected) + ")"}
                </p>
              ))}
            </div>
          </section>
        </div>
        <aside className="hc-assistant">
          <header className="hc-bar">
            <strong>Repo assistant</strong>
          </header>
          <div className="hc-assistant-body">
            <p>{task.ticket}</p>
            {(help || guided) && <p className="hc-hint">{task.hint}</p>}
          </div>
          <div className="hc-assistant-footer">
            <button
              type="button"
              aria-expanded={help || guided}
              onClick={() => {
                if (guided) setGuided(false);
                setHelp(!(guided || help));
              }}
            >
              {help || guided ? "Hide hint" : "Show hint"}
            </button>
          </div>
        </aside>
      </div>
      <footer className="hc-status">
        <span>HireCode</span>
        <span>Local practice workspace</span>
      </footer>
    </section>
  );
}
