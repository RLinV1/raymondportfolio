import Link from "next/link";
import { hero, socials } from "@/data";
import { TextLink } from "./TextLink";

const linkClass =
  "text-ink-mid underline decoration-ink-dim/50 underline-offset-4 transition-colors hover:text-ink hover:decoration-amber";

export function Hero() {
  return (
    <section className="pb-12 pt-28 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-10 sm:pb-16 sm:pt-32">
      <div aria-hidden className="hidden sm:block" />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {hero.name}
        </h1>
        <p className="mt-3 text-[15px] text-ink-mid">{hero.tagline}</p>
        <div className="mt-8 flex max-w-[38rem] flex-col gap-4 text-[17px] leading-[1.7] text-ink-mid">
          {hero.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <li>
            <Link href="/experience" className={linkClass}>
              Experience
            </Link>
          </li>
          <li>
            <Link href="/projects" className={linkClass}>
              Projects
            </Link>
          </li>
          {socials.map((s) => (
            <li key={s.name}>
              <TextLink href={s.link} className="text-ink-mid">
                {s.name}
              </TextLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
