"use client";

import { useCallback, useLayoutEffect, useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiX } from "react-icons/fi";
import type { Interest } from "./models";
import type { courtScene } from "./courtScene";
import { isLab, type Display } from "./labState";
import { InterestLab } from "./InterestLab";
import { spots } from "./courtLayout";

const interests: { name: Interest; title: string; label: string; copy: string }[] = [
  {
    name: "AI & Machine Learning",
    title: "Artificial intelligence",
    label: "AI",
    copy: "I’m interested in how AI can help engineers investigate problems. At Clearwater Analytics, I connected Claude to logs and metrics so it could trace a failed data ingestion back to its cause.",
  },
  {
    name: "Network",
    title: "Machine learning",
    label: "ML",
    copy: "I’m curious about how machines learn from examples. Draw a digit on the grid to see which neurons light up and how the network scores each number.",
  },
  {
    name: "Languages",
    title: "Software engineering",
    label: "Software",
    copy: "I build full-stack apps and developer tools. I like comparing how different languages solve the same problem. Here’s how I’d score three two-point baskets in five languages.",
  },
  {
    name: "Database",
    title: "Data-intensive applications",
    label: "Data",
    copy: "I’m interested in how data-intensive apps spread records across servers. With consistent hashing, each record goes to the next shard clockwise. Watch the gold packets move when you add a shard.",
  },
  {
    name: "DDIA",
    title: "Currently reading",
    label: "DDIA",
    copy: "I’m reading Part II of Designing Data-Intensive Applications. It explores what changes when a database has to work across multiple machines. Open the book for a few examples from a fictional sports app.",
  },
  {
    name: "Badminton",
    title: "Badminton",
    label: "Badminton",
    copy: "I like playing badminton after coding. You’re on the left. Click or tap to serve, then swing as the shuttle reaches your racket. Time it well for a smash. First to three wins.",
  },
  {
    name: "Basketball",
    title: "Basketball",
    label: "Basketball",
    copy: "I like shooting hoops between study sessions. Drag the ball toward the rim and release to shoot. Each basket moves you to a new spot.",
  },
];

const pages = [
  [
    "Replication",
    "You log a basket in an app. Your phone shows two points, but a friend still sees zero.",
    "One server accepted the score. The copy nearest your friend hasn’t received that update yet. Sending reads to more copies can reduce load, but the app has to decide how much delay is acceptable.",
  ],
  [
    "Partitioning",
    "The app covers ten thousand games. One championship game gets half the traffic.",
    "Splitting scores by game ID keeps one game’s events together. It also sends every update for the championship to the same place. Even a neat distribution of IDs can leave one server doing most of the work.",
  ],
  [
    "Transactions",
    "Two players try to book the last badminton court at the same time.",
    "Both see an empty slot. A database can enforce a unique booking for that court and time. Put the reservation and the credit deduction in a single transaction so the player who misses out keeps their credit.",
  ],
  [
    "Unreliable networks",
    "The booking request times out. Did the court get reserved?",
    "Silence doesn’t tell you whether the request failed or the confirmation went missing. Give the booking a unique request ID. If the player retries, the service can recognize the same request and return the original result.",
  ],
  [
    "Agreement",
    "Two servers lose contact, and each thinks it should run the scoreboard.",
    "If both can declare a winner, fans may get conflicting results. A group of servers can agree on a leader through a quorum. During a split, the side without enough votes may have to wait.",
  ],
];

function Reader({ close }: { close: () => void }) {
  const [page, setPage] = useState(0);
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    el.current?.showModal();
  }, []);
  return (
    <dialog className="notes" ref={el} onClose={close} aria-label="DDIA reading notes">
      <header>
        <span>DDIA · Part II · Reading notes</span>
        <button aria-label="Close book" onClick={() => el.current?.close()}>
          <FiX />
        </button>
      </header>
      <article key={page}>
        <div>
          <small>Chapter {page + 5}</small>
          <h2 className="display">{pages[page][0]}</h2>
          <p>{pages[page][1]}</p>
        </div>
        <div>
          <p>{pages[page][2]}</p>
          <a
            href="https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/part02.html"
            target="_blank"
            rel="noreferrer"
          >
            Read Part II on O’Reilly ↗
          </a>
        </div>
      </article>
      <footer>
        <button aria-label="Previous page" disabled={!page} onClick={() => setPage(page - 1)}>
          <FiArrowLeft />
        </button>
        {page + 1} / {pages.length}
        <button aria-label="Next page" disabled={page === pages.length - 1} onClick={() => setPage(page + 1)}>
          <FiArrowRight />
        </button>
      </footer>
    </dialog>
  );
}

function courtPoint(e: React.PointerEvent<HTMLButtonElement>): [number, number] {
  const r = e.currentTarget.getBoundingClientRect();
  return [((e.clientX - r.left) * 42) / r.width - 21, 14 - ((e.clientY - r.top) * 28) / r.height];
}

export function Interests() {
  const [index, setIndex] = useState<number | null>(null);
  const [hover, setHover] = useState<Interest | null>(null);
  const [status, setStatus] = useState("");

  const [travel, setTravel] = useState(false);
  const origin = useRef<DOMRect>();
  const point = useRef<[number, number]>();
  const [reading, setReading] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof courtScene>>();
  const current = index === null ? null : interests[index];
  const name = current?.name ?? null;
  const lab = isLab(name) ? name : null;
  const [display, show] = useState<Display>();
  const action =
    name === "Basketball"
      ? "Shoot"
      : name === "Badminton"
        ? "Hit shuttle"
        : lab === "AI & Machine Learning"
          ? "Greet robot"
          : "Replay animation";
  useEffect(() => {
    let disposed = false;
    import("./courtScene")
      .then(({ courtScene }) => {
        if (disposed || !canvas.current) return;
        scene.current = courtScene(canvas.current, setStatus);
        setReady(!!scene.current);
      })
      .catch(() => setReady(false));
    return () => {
      disposed = true;
      scene.current?.dispose();
    };
  }, []);
  const visit = useCallback((next: number | null, anchor?: [number, number]) => {
    origin.current = canvas.current?.getBoundingClientRect();
    point.current = anchor;
    setHover(null);
    setTravel(!!scene.current);
    setIndex(next);
  }, []);
  const backToCourt = useCallback(() => {
    setReading(false);
    visit(null);
  }, [visit]);

  useLayoutEffect(() => {
    const el = canvas.current;
    const from = origin.current;
    origin.current = undefined;
    if (el && from && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.getAnimations().forEach((a) => a.cancel());
      const to = el.getBoundingClientRect();
      // Keep the projection in place while the copy and controls reflow around it.
      el.animate(
        [
          {
            transform:
              "translate(" +
              (from.x - to.x) +
              "px, " +
              (from.y - to.y) +
              "px) scale(" +
              from.width / to.width +
              ", " +
              from.height / to.height +
              ")",
          },
          { transform: "none" },
        ],
        { duration: name ? 720 : 590, easing: "cubic-bezier(.35,0,.2,1)" },
      );
    }
    const finish = () => {
      setTravel(false);
      if (name === "DDIA") setReading(true);
    };
    if (scene.current) scene.current.select(name, finish, point.current);
    else if (ready === false) finish();
  }, [name, ready]);
  useEffect(() => {
    if (display) scene.current?.update(display);
  }, [display, ready]);
  useEffect(() => {
    scene.current?.hover(hover);
  }, [hover]);
  useEffect(() => {
    const back = (event: KeyboardEvent) => {
      if (name && event.key === "Escape" && !document.querySelector(".guide-chat,dialog[open]"))
        backToCourt();
    };
    window.addEventListener("keydown", back);
    return () => window.removeEventListener("keydown", back);
  }, [name, backToCourt]);
  function target(i: number, x?: number, y?: number, w?: number, h?: number) {
    const item = interests[i];
    const pos = spots[item.name];
    return (
      <button
        key={item.name + (x ?? "")}
        className="court-object"
        data-label={item.label}
        aria-label={item.label}
        style={{
          left: (((x ?? pos[0]) + 21) / 42) * 100 + "%",
          top: ((14 - (y ?? pos[1])) / 28) * 100 + "%",
          width: ((w ?? pos[3]) / 42) * 100 + "%",
          height: ((h ?? pos[4]) / 28) * 100 + "%",
        }}
        onMouseEnter={() => setHover(item.name)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setHover(item.name)}
        onBlur={() => setHover(null)}
        disabled={travel}
        onClick={() => visit(i, x !== undefined && y !== undefined ? [x, y] : undefined)}
      >
        <span>{item.name === "DDIA" ? "Read DDIA notes" : item.label}</span>
      </button>
    );
  }
  return (
    <>
      <section className="about-intro">
        <div className="about-bio">
          <p className="eyebrow flex items-center gap-3">
            <span className="sigil" />
            Raymond Lin
          </p>
          <h1 className="display">{current ? current.title : "About me"}</h1>
          {current ? (
            <>
              <p>{current.copy}</p>
              <button className="action" onClick={backToCourt}>
                <FiArrowLeft />
                Back to court
              </button>
            </>
          ) : (
            <>
              <p>
                I’m a Computer Science Honors student at Stony Brook University. I’m into AI, machine
                learning, software engineering, and building data-intensive applications.
              </p>
              <p>
                I’m reading Part II of <em>Designing Data-Intensive Applications</em>. When I close my laptop,
                I like to play badminton and basketball.
              </p>
              <p className="scene-hint">Pick an object to explore. Try the ball, racket, or book.</p>
            </>
          )}
        </div>
        <div className="object-stage" data-lab={lab ?? undefined} data-travel={travel}>
          <div className="court-canvas" data-fallback={ready === false}>
            <canvas width={840} height={560} ref={canvas} />
            {!current ? (
              <>
                {interests.map((_, i) => target(i))}
                {ready && target(6, 15, 5, 11, 12)}
                {ready && target(5, -5.5, -8.6, 11, 7)}
              </>
            ) : (
              <button
                aria-label={action + " in 3D"}
                className="play-surface"
                disabled={travel}
                data-ball={name === "Basketball"}
                aria-description={
                  name === "Basketball"
                    ? "Drag from the ball to the rim, or use the left and right arrows to aim and Enter to shoot."
                    : undefined
                }
                onPointerDown={(e) => {
                  if (name !== "Basketball" || !e.isPrimary || e.button !== 0) return;
                  if (scene.current?.drag(...courtPoint(e))) e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (name === "Basketball") {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) scene.current?.move(...courtPoint(e));
                  } else if (e.pointerType === "mouse" && name !== "Badminton") {
                    scene.current?.aim(courtPoint(e)[0] / 21);
                  }
                }}
                onPointerLeave={() => {
                  if (name !== "Basketball" && name !== "Badminton") scene.current?.aim(0);
                }}
                onPointerUp={(e) => {
                  if (name === "Basketball" && e.currentTarget.hasPointerCapture(e.pointerId)) {
                    scene.current?.move(...courtPoint(e));
                    scene.current?.release();
                  }
                }}
                onLostPointerCapture={() => scene.current?.release(true)}
                onKeyDown={(e) => {
                  if (name !== "Basketball") return;
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    scene.current?.adjust(e.key === "ArrowLeft" ? -1 : 1);
                  }
                }}
                onClick={(e) => {
                  if (name !== "Basketball" || !e.detail) scene.current?.act();
                }}
              />
            )}
          </div>
          {lab && <InterestLab key={lab} name={lab} show={show} fallback={ready === false} />}
          {current && !lab && name !== "DDIA" && ready && (
            <>
              {name !== "Basketball" && (
                <div className="court-controls">
                  <button onClick={() => scene.current?.act()}>{action}</button>
                </div>
              )}
              <p role="status">{status}</p>
            </>
          )}
        </div>
      </section>
      {reading && <Reader close={backToCourt} />}
    </>
  );
}
