import Link from "next/link";
import { navItems } from "@/data";
import { ThemeToggle } from "./ThemeToggle";

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ground">
      <nav className="mx-auto flex h-14 max-w-page items-center justify-between px-6">
        <Link
          href="/"
          className="text-sm font-semibold text-ink transition-colors hover:text-amber"
        >
          Raymond Lin
        </Link>
        <ul className="flex items-center gap-5 text-sm sm:gap-7">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.link}
                className="text-ink-mid transition-colors hover:text-ink"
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
