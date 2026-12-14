import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Projects } from "@/components/Projects";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects | Raymond Lin",
  description: "Selected projects by Raymond Lin.",
};

export default function ProjectsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-page px-6 pt-28 sm:pt-32">
        <header className="pb-9 sm:pb-12">
          <p className="eyebrow flex items-center gap-3"><span className="sigil" aria-hidden />Raymond Lin</p>
          <h1 className="display mt-4 text-6xl leading-none text-ink sm:text-7xl">Projects</h1>
        </header>
        <Projects />
        <Footer />
      </main>
    </>
  );
}
