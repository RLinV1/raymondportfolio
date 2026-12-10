// The one link style used across the site: quiet underline that turns amber
// on hover. External links open in a new tab.
export function TextLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`underline decoration-ink-dim/50 underline-offset-4 transition-colors hover:text-ink hover:decoration-amber ${className}`}
    >
      {children}
    </a>
  );
}
