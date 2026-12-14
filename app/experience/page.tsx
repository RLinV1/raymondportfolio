import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { socials } from "@/data";

export const metadata: Metadata = {
  title: "Experience | Raymond Lin",
  description:
    "Raymond Lin's work history: backend and AI tooling at SwiftControl Systems and Clearwater Analytics, plus programs and teaching.",
};

export default function ExperiencePage() {
  return (
    <>
      <div className="print:hidden">
        <Nav />
      </div>
      <main className="mx-auto max-w-[64rem] px-6 pt-28 sm:pt-32 print:max-w-none print:px-0 print:pt-0">
        <header className="pb-12 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-10 sm:pb-16 print:block print:pb-6">
          <div aria-hidden className="hidden sm:block print:hidden" />
          <div>
            <p className="eyebrow flex items-center gap-3 print:hidden"><span className="sigil" aria-hidden />Raymond Lin</p>
            <h1 className="display mt-4 text-6xl leading-none text-ink sm:text-7xl print:mt-0 print:text-3xl">
              <span className="print:hidden">Experience</span>
              <span className="hidden print:inline">Raymond Lin</span>
            </h1>
            <p className="mt-3 max-w-[38rem] text-[15px] leading-relaxed text-ink-mid">
              Computer Science Honors student at Stony Brook University.
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {socials.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.link}
                    target={s.link.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="text-ink-mid underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-amber"
                  >
                    {s.name}
                  </a>
                  <span className="hidden print:inline text-ink-dim">
                    {" "}
                    ({s.link.replace(/^mailto:|^https:\/\//, "")})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="border-t border-line pt-12 sm:pt-16 print:border-0 print:pt-0">
          <Experience />
        </div>

        <div className="mt-16 print:hidden">
          <Footer />
        </div>
      </main>
    </>
  );
}
