import { socials } from "@/data";
import { Model } from "./Model";

export function Footer() {
  return (
    <footer className="soft-divider">
      <div className="flex flex-wrap items-center justify-between gap-3 py-6">
        <p className="font-mono text-[13px] text-ink-dim">
          © 2026 Raymond Lin
        </p>
        <a className="back-top inline-flex items-center gap-1 text-sm text-ink-mid hover:text-ink" href="#top">
          <Model name="lantern" /> Back to top
        </a>
        <ul className="flex gap-6">
          {socials.map((s) => (
            <li key={s.name}>
              <a
                href={s.link}
                target={s.link.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="font-mono text-[13px] text-ink-dim transition-colors hover:text-amber"
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
