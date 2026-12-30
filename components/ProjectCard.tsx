import { FiArrowUpRight } from "react-icons/fi";
import type { PortfolioProject } from "@/data";
import { Artwork } from "./Artwork";
import { TechIcon } from "./TechIcon";

export function ProjectCardContent({ project, linkTabIndex }: { project: PortfolioProject; linkTabIndex?: number }) {
  return (
    <>
      <Artwork project={project.title} tabIndex={linkTabIndex} />
      <div className="project-card-copy flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="display text-2xl leading-tight text-ink sm:text-3xl">{project.title}</h3>
          {project.year && <p className="mt-1 font-mono text-xs text-ink-dim">{project.year}</p>}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-mid">{project.description}</p>
        {!!project.tech?.length && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.tech.map((technology) => (
              <li
                key={technology}
                className="tech-chip inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs text-ink-mid"
              >
                <TechIcon name={technology} className="text-sm" />
                {technology}
              </li>
            ))}
          </ul>
        )}
        {project.links.length > 0 && (
          <div className="project-card-links flex flex-wrap gap-x-6 gap-y-1">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                aria-label={link.ariaLabel}
                tabIndex={linkTabIndex}
                className="text-link min-h-11"
              >
                {link.label} <FiArrowUpRight aria-hidden />
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
