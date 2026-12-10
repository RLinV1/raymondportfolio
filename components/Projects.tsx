import { projects, minorProjects } from "@/data";
import { Section } from "./Section";
import { TextLink } from "./TextLink";

export function Projects() {
  return (
    <>
      <Section id="projects" label="2026">
        <ol className="flex flex-col gap-10">
          {projects.map((project) => (
            <li key={project.title}>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <h3 className="text-[17px] font-semibold text-ink">{project.title}</h3>
                <p className="text-sm text-ink-dim sm:shrink-0">
                  <TextLink href={project.link}>Code</TextLink>
                </p>
              </div>
              <p className="mt-2 max-w-[38rem] text-[15px] leading-[1.65] text-ink-mid">
                {project.description}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-dim">
                {project.tech.join(", ")}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="earlier" label="Earlier">
        <ul className="flex flex-col gap-2 text-[15px] leading-[1.65] text-ink-mid">
          {minorProjects.map((project) => (
            <li key={project.title}>
              <TextLink href={project.link} className="text-ink">
                {project.title}
              </TextLink>
              <span className="text-ink-dim">: {project.description}</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
