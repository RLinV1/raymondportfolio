"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/data";
import { ThemeToggle } from "./ThemeToggle";

export function Nav() {
  const path = usePathname();
  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 backdrop-blur-md print:hidden">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-page items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Raymond Lin"
          className="display flex shrink-0 items-center gap-2 text-lg text-ink transition-colors hover:text-amber sm:text-[1.4rem]"
        >
          <span className="brand-mark" aria-hidden><span className="sigil" /></span>
          <span className="hidden min-[410px]:inline">Raymond<span className="hidden min-[460px]:inline"> Lin</span></span>
        </Link>
        <ul className="flex items-center gap-3 sm:gap-7">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.link}
                aria-current={path === item.link ? "page" : undefined}
                className="nav-link text-xs capitalize text-ink-mid transition-colors hover:text-amber sm:text-sm"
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
