import Link from "next/link";
import { navItems } from "@/data";
import { ThemeToggle } from "./ThemeToggle";

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ground/70 backdrop-blur-md print:hidden">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-page items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="display flex shrink-0 items-center gap-2 text-lg text-ink transition-colors hover:text-amber sm:text-[1.4rem]"
        >
          <span className="brand-mark" aria-hidden><span className="sigil" /></span>
          Raymond Lin
        </Link>
        <ul className="flex items-center gap-3 sm:gap-7">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.link}
                className="font-mono text-[11px] capitalize text-ink-mid transition-colors hover:text-amber sm:text-[13px]"
              >
                {item.name}
              </Link>
            </li>
          ))}
          <li>
            <ThemeToggle />
          </li>
        </ul>
      </nav>
    </header>
  );
}
