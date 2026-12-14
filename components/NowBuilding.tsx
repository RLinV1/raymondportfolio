import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { building } from "@/data";
import { ProjectCarousel } from "./ProjectCarousel";
import { Section } from "./Section";

export function NowBuilding() {
  return (
    <Section
      id="now-building"
      label="Currently building"
      action={<Link href="/projects" className="text-link">All projects <FiArrowRight aria-hidden /></Link>}
    >
      <ProjectCarousel label="Current projects" projects={building} autoPlay showControls={false} />
    </Section>
  );
}
