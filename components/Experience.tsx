import { experience } from "@/data";

type Job = (typeof experience)[number];

const groups = ["Engineering", "Programs", "Teaching"] as const;

// Turn the phrases listed in job.links into anchors, leaving the rest as text.
function withLinks(text: string, links?: Record<string, string>) {
  if (!links) return text;
  const keys = Object.keys(links);
  const pattern = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return text.split(pattern).map((part, i) =>
    links[part] ? (
      <a
        key={i}
        href={links[part]}
        target="_blank"
        rel="noreferrer"
        className="text-ink underline decoration-ink-dim/60 underline-offset-[3px] transition-colors hover:decoration-amber"
      >
        {part}
      </a>
    ) : (
      part
    )
  );
}

function Entry({ job }: { job: Job }) {
  return (
    <li className="relative break-inside-avoid border-l border-line pl-5 before:absolute before:-left-[4px] before:top-2 before:h-[7px] before:w-[7px] before:rotate-45 before:bg-sage print:border-0 print:pl-0 print:before:hidden">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="text-[17px] font-semibold text-ink">{job.company}</h3>
        <p className="text-sm text-ink-dim [font-variant-numeric:tabular-nums] sm:shrink-0">
          {job.period}
        </p>
      </div>
      <p className="mt-0.5 text-[15px] text-ink-mid">{job.role}</p>

      <ul className="mt-3 flex flex-col gap-2 pl-[1.1em] text-[15px] leading-[1.65] text-ink-mid marker:text-ink-dim [list-style-type:'–__'] [&>li]:pl-1">
        {job.points.map((point) => (
          <li key={point}>{withLinks(point, job.links)}</li>
        ))}
      </ul>

      {job.tech && (
        <p className="mt-3 text-[13px] leading-relaxed text-ink-dim">
          {job.tech.join(", ")}
        </p>
      )}
    </li>
  );
}

export function Experience() {
  return (
    <div className="flex flex-col gap-14 sm:gap-16 print:gap-8">
      {groups.map((group) => {
        const jobs = experience.filter((job) => job.group === group);
        if (jobs.length === 0) return null;
        return (
          <section
            key={group}
            aria-labelledby={`exp-${group}`}
            className="grid gap-6 sm:grid-cols-[9rem_1fr] sm:gap-10 print:block"
          >
            <h2
              id={`exp-${group}`}
              className="text-sm font-medium text-ink sm:pt-[3px] print:mb-4 print:border-b print:border-line print:pb-1 print:uppercase print:tracking-wide"
            >
              {group}
            </h2>
            <ol className="flex flex-col gap-10 print:gap-5">
              {jobs.map((job) => (
                <Entry key={job.company} job={job} />
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
