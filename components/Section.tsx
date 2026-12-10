// A page section in the same two-column layout as the resume: a short label
// in a narrow left column, content on the right. Stacks on small screens.
export function Section({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-label`}
      className="scroll-mt-20 grid gap-6 border-t border-line py-12 sm:grid-cols-[9rem_1fr] sm:gap-10 sm:py-16"
    >
      <h2 id={`${id}-label`} className="text-sm font-medium text-ink sm:pt-[3px]">
        {label}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
