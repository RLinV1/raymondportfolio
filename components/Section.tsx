export function Section({
  id,
  label,
  children,
  action,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="section-frame scroll-mt-24 py-10 sm:py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 id={`${id}-title`} className="display text-4xl leading-none text-ink sm:text-5xl">
          {label}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
