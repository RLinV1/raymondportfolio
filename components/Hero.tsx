import Link from "next/link";
import { hero, socials } from "@/data";

export function Hero() {
  return (
    <section className="lake-hero" aria-labelledby="hero-title">
      <div className="lake-hero-heading">
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="hero-title" className="display mt-4 text-[clamp(2.4rem,6.7vw,5.9rem)] leading-none text-ink">
          {hero.name}
        </h1>
      </div>
      <div className="lake-hero-copy">
        <p className="max-w-[30rem] text-[17px] leading-relaxed text-ink sm:text-lg">
          {hero.lede}
        </p>
        <p className="mt-3 max-w-[29rem] text-sm leading-relaxed text-ink-mid sm:text-[15px]">
          {hero.bio}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-7">
          <Link href="/projects" className="action">
            Explore projects
          </Link>
          <Link href="/experience" className="action">
            View experience
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {socials.map((s) => (
            <li key={s.name}>
              <a
                href={s.link}
                target={s.link.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="text-sm text-ink-mid underline-offset-4 transition-colors hover:text-amber hover:underline"
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="lake-status">
        <Link href="#now-building" className="underline decoration-line underline-offset-4 hover:text-ink">
          {hero.now}
        </Link>
      </p>
    </section>
  );
}
