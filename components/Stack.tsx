import { stack } from "@/data";
import { Section } from "./Section";
import { TechIcon } from "./TechIcon";

const hueDot: Record<string, string> = {
  amber: "bg-amber",
  cobalt: "bg-cobalt",
  sage: "bg-sage",
};

const hueChip: Record<string, string> = {
  amber: "hover:border-amber/50 hover:text-amber",
  cobalt: "hover:border-cobalt/50 hover:text-cobalt",
  sage: "hover:border-sage/50 hover:text-sage",
};

export function Stack() {
  return (
    <Section id="stack" label="Stack">
      <div className="grid gap-4 md:grid-cols-3">
        {stack.map((group) => (
          <div key={group.label} className="stack-card border border-line bg-panel/90 p-6">
            <h3 className="display mb-4 flex items-center gap-3 text-2xl text-ink">
              <span
                aria-hidden
                className={`sigil ${hueDot[group.hue]}`}
              />
              {group.label}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className={`inline-flex items-center gap-1.5 rounded border border-line bg-panel/60 px-3 py-1.5 font-mono text-[13px] text-ink-mid transition-colors ${hueChip[group.hue]}`}
                >
                  <TechIcon name={item} className="text-[15px]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
