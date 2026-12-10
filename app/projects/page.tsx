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
      <main className="mx-auto max-w-page px-6 pt-20">
        <Projects />
        <Footer />
      </main>
    </>
  );
}
