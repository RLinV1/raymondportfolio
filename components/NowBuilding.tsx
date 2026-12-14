import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { building } from "@/data";
import { Artwork } from "./Artwork";
import { Section } from "./Section";
import { TechIcon } from "./TechIcon";

export function NowBuilding() {
  if (building.length === 0) return null;

  return (
    <Section
      id="now-building"
      label="Currently building"
      action={<Link href="/projects" className="text-link">All projects <FiArrowRight aria-hidden /></Link>}
    >
      <ul className="grid gap-6 md:grid-cols-2">
        {building.map((project) => (
          <li key={project.title}>
            <article className="project-card flex h-full flex-col">
              <Artwork project={project.title} />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="display text-4xl leading-tight text-ink">{project.title}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-mid">
                  {project.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <li
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded border border-line bg-ground/60 px-2.5 py-1 font-mono text-xs text-ink-mid"
                    >
                      <TechIcon name={tech} className="text-sm" />
                      {tech}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line pt-3">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${project.title} live site`}
                    className="text-link min-h-11"
                  >
                    Live site <FiArrowUpRight aria-hidden />
                  </a>
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${project.title} on GitHub`}
                      className="text-link min-h-11"
                    >
                      GitHub <FiArrowUpRight aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
