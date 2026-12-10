import { building } from "@/data";
import { Section } from "./Section";
import { TextLink } from "./TextLink";

export function NowBuilding() {
  if (building.length === 0) return null;

  return (
    <Section id="now" label="Working on">
      <ol className="flex flex-col gap-10">
        {building.map((item) => (
          <li key={item.title}>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h3 className="text-[17px] font-semibold text-ink">{item.title}</h3>
              <p className="flex gap-4 text-sm text-ink-dim sm:shrink-0">
                <TextLink href={item.link}>Site</TextLink>
                {item.repo && <TextLink href={item.repo}>Code</TextLink>}
              </p>
            </div>
            <p className="mt-2 max-w-[38rem] text-[15px] leading-[1.65] text-ink-mid">
              {item.summary ?? item.description}
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-dim">
              {item.tech.join(", ")}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
