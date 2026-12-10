import { stack } from "@/data";
import { Section } from "./Section";

export function Stack() {
  return (
    <Section id="stack" label="Tools">
      <dl className="grid gap-x-8 gap-y-4 text-[15px] leading-[1.65] sm:grid-cols-[8rem_1fr]">
        {stack.map((group) => (
          <div key={group.label} className="contents">
            <dt className="text-ink-dim">{group.label}</dt>
            <dd className="-mt-3 text-ink-mid sm:mt-0">{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
