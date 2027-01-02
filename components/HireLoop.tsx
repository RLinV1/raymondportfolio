import { useRef, useState } from "react";
import { FiFileText, FiBookmark, FiCheck, FiChevronDown, FiSliders, FiTrash2 } from "react-icons/fi";

const jobs = [
  {
    role: "Frontend engineer",
    reqs: ["TypeScript", "React", "GraphQL"],
    description:
      "Build an accessible search page for a travel app. Use GraphQL to fetch fares as people change dates, and keep the results fast on mobile connections.",
  },
  {
    role: "Backend engineer",
    reqs: ["Go", "PostgreSQL", "Docker"],
    description:
      "Build Go services that reserve inventory at checkout. Design PostgreSQL transactions to prevent double bookings and test how the API handles retries.",
  },
  {
    role: "Full-stack engineer",
    reqs: ["React", "TypeScript", "Python", "Docker"],
    description:
      "Build scheduling tools for clinic staff. Connect a React calendar to a Python API so teams can trade shifts, flag conflicts and see changes in real time.",
  },
  {
    role: "Platform engineer",
    reqs: ["Docker", "Go", "Python"],
    description:
      "Help engineering teams ship services safely. Create disposable test environments with Docker and write tools that spot failed deployments and roll them back.",
  },
];
const skillsList = Array.from(new Set(jobs.flatMap((job) => job.reqs)));
const stages = ["Saved", "Applied", "Interview", "Offer"] as const;
type Stage = (typeof stages)[number];

function JobDetails({ job }: { job: (typeof jobs)[number] }) {
  return (
    <details className="job-details">
      <summary>
        <strong>{job.role}</strong>
        <FiChevronDown aria-hidden />
      </summary>
      <p>{job.description}</p>
    </details>
  );
}

export function HireLoop() {
  const [skills, setSkills] = useState(["React", "TypeScript", "Python"]);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<"resume" | "matches" | "tracker">("resume");
  const [saved, setSaved] = useState<Record<string, Stage>>({});
  const [target, setTarget] = useState<Stage | null>(null);
  const dragging = useRef<string | null>(null);
  const focusRole = useRef<string | null>(null);
  const toggle = (skill: string) =>
    setSkills((old) => (old.includes(skill) ? old.filter((s) => s !== skill) : [...old, skill]));
  const matches = jobs
    .map((job) => ({
      job,
      score: Math.round((100 * job.reqs.filter((s) => skills.includes(s)).length) / job.reqs.length),
    }))
    .sort((a, b) => b.score - a.score);
  const count = Object.keys(saved).length;

  function move(role: string, stage: Stage) {
    if (saved[role] === stage) return;
    focusRole.current = role;
    setSaved({ ...saved, [role]: stage });
  }
  function stopDragging() {
    dragging.current = null;
    setTarget(null);
  }

  return (
    <div className="hireloop">
      <div className="hire-tabs">
        <button aria-pressed={tab === "resume"} onClick={() => setTab("resume")}>
          Résumé
        </button>
        <button aria-pressed={tab === "matches"} onClick={() => setTab("matches")}>
          Matches
        </button>
        <button aria-pressed={tab === "tracker"} onClick={() => setTab("tracker")}>
          Tracker ({count})
        </button>
      </div>
      {tab === "resume" ? (
        <div className="resume-preview">
          <div>
            <h2>Upload your resume</h2>
            <p>Try a sample résumé to find matching roles. You can edit the skills before saving a job.</p>
            <button
              onClick={() => {
                setTab("matches");
                setEditing(true);
              }}
            >
              <FiFileText />
              Use sample résumé
            </button>
          </div>
          <div className="resume-scan" aria-hidden="true">
            <div>
              <strong>Daniel Okafor</strong>
              <small>Software engineer</small>
              {["Education", "Experience", "Skills"].map((s, i) => (
                <div key={s}>
                  <b>
                    {s} <FiCheck />
                  </b>
                  {i === 2 ? (
                    <small>{skills.join(" · ")}</small>
                  ) : (
                    <>
                      <i />
                      <i />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : tab === "tracker" ? (
        <>
          <h2>My applications</h2>
          {!count && <p>Bookmark a match to track it here.</p>}
          <div className="job-board" aria-label="Application stages" role="group">
            {stages.map((stage) => {
              const entries = jobs.filter((job) => saved[job.role] === stage);
              return (
                <div
                  key={stage}
                  className="job-lane"
                  role="group"
                  aria-label={stage}
                  data-target={target === stage}
                  onDragOver={(event) => {
                    if (!dragging.current) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    setTarget(stage);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTarget(null);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragging.current) move(dragging.current, stage);
                    stopDragging();
                  }}
                >
                  <h3>
                    {stage}
                    <span>{entries.length}</span>
                  </h3>
                  {entries.map((job) => (
                    <article
                      key={job.role}
                      className="job-card"
                      draggable
                      onDragStart={(event) => {
                        dragging.current = job.role;
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", job.role);
                      }}
                      onDragEnd={stopDragging}
                    >
                      <span className="job-grip" aria-hidden="true" />
                      <JobDetails job={job} />
                      <div className="job-actions">
                        <select
                          aria-label={job.role + " stage"}
                          ref={(el) => {
                            if (el && focusRole.current === job.role) {
                              el.focus();
                              focusRole.current = null;
                            }
                          }}
                          value={stage}
                          onChange={(event) => move(job.role, event.target.value as Stage)}
                        >
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          aria-label={"Remove " + job.role}
                          title="Remove application"
                          onClick={() => {
                            const next = { ...saved };
                            delete next[job.role];
                            setSaved(next);
                          }}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })}
          </div>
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
              {skillsList.map((s) => (
                <button key={s} aria-pressed={skills.includes(s)} onClick={() => toggle(s)}>
                  {skills.includes(s) && <FiCheck />}
                  {s}
                </button>
              ))}
            </div>
          )}
          {matches.map(({ job, score }) => (
            <div className="job-row" key={job.role}>
              <div>
                <JobDetails job={job} />
                <small>{job.reqs.join(" · ")}</small>
              </div>
              <b>{score}%</b>
              <button
                className="bookmark"
                aria-label={(saved[job.role] ? "View in tracker" : "Save job") + " · " + job.role}
                title={saved[job.role] ? "View in tracker" : "Save job"}
                onClick={() =>
                  saved[job.role] ? setTab("tracker") : setSaved({ ...saved, [job.role]: "Saved" })
                }
              >
                <FiBookmark fill={saved[job.role] ? "currentColor" : "none"} />
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
