import Link from "next/link";
import { FiArrowRight, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { hero, socials } from "@/data";

const icons = { GitHub: FiGithub, LinkedIn: FiLinkedin, Email: FiMail };

export function Hero() {
  return (
    <section className="lake-hero" aria-labelledby="hero-title">
      <div className="lake-hero-heading">
        <p className="eyebrow flex items-center gap-3"><span className="sigil" aria-hidden />{hero.eyebrow}</p>
        <h1 id="hero-title" className="display mt-4 text-[clamp(2.4rem,6.7vw,5.9rem)] leading-none text-ink">
          {hero.name.split(" ").map((word, i) => (
            <span key={word}>{i > 0 && " "}<span className="hero-word">{word}</span></span>
          ))}
        </h1>
      </div>
      <div className="lake-hero-copy">
        <p className="max-w-[30rem] text-[17px] leading-relaxed text-ink sm:text-lg">
          {hero.lede}
        </p>
        <p className="mt-3 max-w-[29rem] text-sm leading-relaxed text-ink-mid sm:text-[15px]">
          {hero.bio}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 sm:gap-x-7">
          <Link href="/projects" className="action">
            Explore projects <FiArrowRight aria-hidden />
          </Link>
          <Link href="/experience" className="action">
            View experience <FiArrowRight aria-hidden />
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {socials.map((s) => {
            const Icon = icons[s.name as keyof typeof icons];
            return (
              <li key={s.name}>
                <a
                  href={s.link}
                  target={s.link.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-ink-mid underline-offset-4 transition-colors hover:text-amber hover:underline"
                >
                  {Icon && <Icon aria-hidden />} {s.name}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
