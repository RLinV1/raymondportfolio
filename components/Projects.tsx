import { FiArrowUpRight } from "react-icons/fi";
import { projects, minorProjects } from "@/data";
import { Artwork } from "./Artwork";
import { Section } from "./Section";
import { TechIcon } from "./TechIcon";

export function Projects() {
  return (
    <Section id="projects" label="Selected projects">
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <li key={project.title}>
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="project-card group flex h-full flex-col"
            >
              <Artwork project={project.title} />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="mb-2 flex items-center justify-between gap-4 text-amber">
                  <span className="font-mono text-xs">{project.year}</span>
                  <FiArrowUpRight aria-hidden />
                </div>
                <h3 className="display text-[1.85rem] leading-tight text-ink transition-colors group-hover:text-amber">
                  {project.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-mid">
                  {project.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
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
              </div>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <h3 className="display mb-3 text-2xl text-ink">Earlier work</h3>
        <ul className="flex flex-col gap-1.5">
          {minorProjects.map((project) => (
            <li key={project.title} className="text-[15px] text-ink-mid">
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors hover:text-amber hover:decoration-amber"
              >
                {project.title}
              </a>
              <span className="text-ink-dim"> · {project.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
