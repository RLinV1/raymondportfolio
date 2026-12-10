import { socials } from "@/data";
import { Section } from "./Section";
import { TextLink } from "./TextLink";

export function Footer() {
  return (
    <footer>
      <Section id="contact" label="Contact">
        <p className="max-w-[38rem] text-[15px] leading-[1.65] text-ink-mid">
          I&apos;m looking for internship and new-grad roles. Email is the
          fastest way to reach me:{" "}
          <TextLink href="mailto:rlin7289@gmail.com" className="text-ink">
            rlin7289@gmail.com
          </TextLink>
        </p>
      </Section>

      <div className="flex flex-col items-start justify-between gap-3 border-t border-line py-8 text-sm text-ink-dim sm:flex-row sm:items-center">
        <p>© 2026 Raymond Lin</p>
        <ul className="flex gap-5">
          {socials.map((s) => (
            <li key={s.name}>
              <TextLink href={s.link}>{s.name}</TextLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
