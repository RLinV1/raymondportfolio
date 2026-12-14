import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { ProjectCardContent } from "@/components/ProjectCard";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { Footer } from "@/components/Footer";
import { Section } from "@/components/Section";
import { building, earlierProjects } from "@/data";

export const metadata: Metadata = {
  title: "Projects | Raymond Lin",
  description: "Selected projects by Raymond Lin.",
};

export default function ProjectsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-page px-6 pt-28 sm:pt-32">
        <header className="interior-heading pb-9 sm:pb-12">
          <p className="eyebrow flex items-center gap-3"><span className="sigil" aria-hidden />Raymond Lin</p>
          <h1 className="display mt-4 text-5xl leading-none text-ink sm:text-7xl">Projects</h1>
        </header>
        <section className="projects-showcase pb-10 sm:pb-14" aria-labelledby="featured-projects-title">
          <h2 id="featured-projects-title" className="sr-only">Featured projects</h2>
          <div className="project-grid grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {building.map((project) => (
              <article key={project.title} className="project-card project-grid-card">
                <ProjectCardContent project={project} />
              </article>
            ))}
          </div>
        </section>
        <Section id="earlier-work" label="Earlier work">
          <ProjectCarousel label="Earlier projects" projects={earlierProjects} />
        </Section>
        <Footer />
      </main>
    </>
  );
}
