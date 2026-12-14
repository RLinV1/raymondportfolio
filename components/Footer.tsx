import { socials } from "@/data";

export function Footer() {
  return (
    <footer className="soft-divider">
      <div className="flex flex-col items-start justify-between gap-3 py-6 sm:flex-row sm:items-center">
        <p className="font-mono text-[13px] text-ink-dim">
          © 2026 Raymond Lin
        </p>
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
