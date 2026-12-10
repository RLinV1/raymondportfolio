import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Projects } from "@/components/Projects";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects | Raymond Lin",
  description:
    "Projects by Raymond Lin: Flow, Plutus, a Discord-style messaging platform, and earlier Java games.",
};

export default function ProjectsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-page px-6 pt-28 sm:pt-32">
        <header className="pb-12 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-10 sm:pb-16">
          <div aria-hidden className="hidden sm:block" />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Projects
            </h1>
            <p className="mt-3 max-w-[38rem] text-[15px] leading-relaxed text-ink-mid">
              Things I&apos;ve built outside of work. The code for each one is on
              GitHub.
            </p>
          </div>
        </header>
        <Projects />
        <Footer />
      </main>
    </>
  );
}
