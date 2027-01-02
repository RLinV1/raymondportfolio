import "./workspaceDemos.css";
import { useEffect, useRef, useState } from "react";
import {
  FiActivity,
  FiArrowRight,
  FiCheck,
  FiCode,
  FiDatabase,
  FiGitBranch,
  FiHash,
  FiLayers,
  FiMenu,
  FiMessageSquare,
  FiMonitor,
  FiPlus,
  FiSend,
  FiServer,
  FiShield,
  FiUsers,
} from "react-icons/fi";

const services = [
  {
    name: "Client",
    icon: FiCode,
    x: 12,
    y: 49,
    note: "Sends a scheduling request with the selected time zone.",
  },
  {
    name: "API",
    icon: FiMonitor,
    x: 39,
    y: 21,
    note: "Validates the request and passes the job to the scheduler.",
  },
  {
    name: "Scheduler",
    icon: FiGitBranch,
    x: 47,
    y: 59,
    note: "Checks for conflicts and reserves the next available time.",
  },
  { name: "Store", icon: FiDatabase, x: 78, y: 44, note: "Commits the reservation and returns its ID." },
  { name: "Auth", icon: FiShield, x: 65, y: 15, note: "Checks the signed-in user’s workspace permissions." },
  { name: "Queue", icon: FiLayers, x: 24, y: 79, note: "Buffers work while the scheduler is busy." },
  { name: "Events", icon: FiActivity, x: 82, y: 78, note: "Publishes a confirmation to subscribers." },
  { name: "Replica", icon: FiServer, x: 91, y: 17, note: "Serves read-only copies of the schedule." },
];
const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [1, 4],
  [0, 5],
  [5, 2],
  [2, 6],
  [3, 6],
  [3, 7],
];
export function ServiceGraph() {
  const [node, set] = useState(0);
  return (
    <div className="mini explorer">
      <header>
        <FiGitBranch />
        swiftctl-graph <small>8 services · 9 links</small>
      </header>
      <div className="node-map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {links.map(([a, b]) => (
            <line
              key={a + "-" + b}
              x1={services[a].x}
              y1={services[a].y}
              x2={services[b].x}
              y2={services[b].y}
              className={a === node || b === node ? "lit" : ""}
            />
          ))}
        </svg>
        {services.map(({ x, y, name, icon: Icon }, i) => (
          <button
            key={name}
            style={{ left: x + "%", top: y + "%" }}
            aria-pressed={node === i}
            onClick={() => set(i)}
          >
            <Icon />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="node-info">
        <div>
          <strong>{services[node].name}</strong>
          <p>{services[node].note}</p>
        </div>
        <button className="primary" onClick={() => set([1, 2, 3, 6, 1, 2, 0, 3][node])}>
          Follow request <FiArrowRight />
        </button>
      </div>
    </div>
  );
}

const stages = ["Queued", "Draft ready", "Reviewed", "Merged"];
export function Flow() {
  const [text, write] = useState("");
  const [tasks, set] = useState(
    [
      "Add a project filter",
      "Test the search form",
      "Improve keyboard navigation",
      "Update the release notes",
    ].map((name, stage) => ({ name, stage })),
  );
  const [filter, choose] = useState(-1);
  return (
    <div className="mini flow">
      <header>
        <FiLayers /> Flow <small>Engineering / Ticket queue</small>
      </header>
      <div className="flow-body">
        <div className="pipeline">
          {[FiMessageSquare, FiCode, FiCheck, FiShield].map((Icon, i) => (
            <button key={i} aria-pressed={filter === i} onClick={() => choose(i === filter ? -1 : i)}>
              <Icon />
              <span>{stages[i]}</span>
              <strong>{tasks.filter((t) => t.stage === i).length}</strong>
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            set([...tasks, { name: text.trim(), stage: 0 }]);
            write("");
            choose(-1);
          }}
        >
          <input
            placeholder="New ticket"
            aria-label="New ticket"
            value={text}
            maxLength={90}
            onChange={(e) => write(e.target.value)}
          />
          <button className="primary" disabled={!text.trim()}>
            <FiPlus />
            Add
          </button>
        </form>
        <div className="ticket-list">
          {tasks.map(({ name, stage }, i) =>
            filter === -1 || filter === stage ? (
              <div key={i} className="ticket">
                <small>FL-{104 + i}</small>
                <strong>{name}</strong>
                <span data-step={stage}>{stages[stage]}</span>
                <button
                  onClick={() => set(tasks.map((t, j) => (i === j ? { ...t, stage: (stage + 1) % 4 } : t)))}
                >
                  {["Draft change", "Review", "Merge", "Reopen"][stage]} <FiArrowRight />
                </button>
              </div>
            ) : null,
          )}
          {filter !== -1 && (
            <button className="all-tickets" onClick={() => choose(-1)}>
              Show all tickets
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const rooms = ["general", "engineering", "showcase"];
const people = ["Raymond", "Maya", "Leo", "You"];
const initial = [
  { room: 0, by: 0, body: "Welcome to the server! What’s everyone building this week?", time: "10:02 AM" },
  { room: 0, by: 1, body: "I just finished the message search. Trying it on mobile now.", time: "10:05 AM" },
  { room: 0, by: 2, body: "Nice! I’ll put the new icons in #showcase.", time: "10:08 AM" },
  {
    room: 1,
    by: 0,
    body: "I’m testing reconnects. Check that messages stay in order when you go back online.",
    time: "10:11 AM",
  },
  { room: 2, by: 2, body: "The new channel icons are ready for feedback!", time: "10:14 AM" },
];
export function Messages() {
  const [channel, set] = useState(0),
    [text, write] = useState(""),
    [messages, post] = useState(initial),
    [menu, toggle] = useState(false),
    [members, list] = useState(true);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [channel, messages]);
  return (
    <div className="mini chat" data-open={menu}>
      <div className="servers">
        <FiMessageSquare />
        <span>RL</span>
      </div>
      <div className="channels">
        <header>Raymond’s lab</header>
        <small>TEXT CHANNELS</small>
        {rooms.map((name, i) => (
          <button
            key={name}
            aria-pressed={channel === i}
            onClick={() => {
              set(i);
              toggle(false);
              write("");
            }}
          >
            <FiHash />
            {name}
          </button>
        ))}
        <div className="account">
          <span className="avatar" data-by={3}>
            Y
          </span>
          You
        </div>
      </div>
      <div className="conversation">
        <header>
          <button
            className="chat-menu"
            aria-label="Channels"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            <FiMenu />
          </button>
          <FiHash />
          {rooms[channel]}
          <button aria-label="Members" aria-pressed={members} onClick={() => list(!members)}>
            <FiUsers />
          </button>
        </header>
        <div className="thread" ref={log} role="log">
          <h2>Welcome to #{rooms[channel]}!</h2>
          <p>Local demo · Only you can see what you send.</p>
          {messages.map((m, i) =>
            m.room === channel ? (
              <article key={i}>
                <span className="avatar" data-by={m.by}>
                  {people[m.by][0]}
                </span>
                <div>
                  <strong data-by={m.by}>{people[m.by]}</strong> <time>{m.time}</time>
                  <p>{m.body}</p>
                </div>
              </article>
            ) : null,
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            post([
              ...messages,
              {
                room: channel,
                by: 3,
                body: text.trim(),
                time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
              },
            ]);
            write("");
          }}
        >
          <input
            aria-label="Message"
            value={text}
            maxLength={500}
            placeholder={"Message #" + rooms[channel]}
            onChange={(e) => write(e.target.value)}
          />
          <button disabled={!text.trim()} aria-label="Send">
            <FiSend />
          </button>
        </form>
      </div>
      {members && (
        <div className="members">
          <small>ONLINE — 4</small>
          {people.map((name, i) => (
            <div key={name}>
              <span className="avatar" data-by={i}>
                {name[0]}
              </span>
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
