import { building, earlierProjects, experience, hero, socials, stack } from "@/data";

const projects = [...building, ...earlierProjects];
const engineering = experience.filter((job) => job.group === "Engineering");
const roles = (jobs: typeof experience) =>
  jobs.map((job) => `${job.company} · ${job.role}\n${job.period}`).join("\n\n");
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
export const welcome = ["Work experience", "Show projects", "Tech stack", "Contact Raymond"];
type Link = { label: string; href: string };
export type Answer = { text: string; topic?: string; links?: Link[]; prompts?: string[] };
const contact = socials.map((s) => ({ label: s.name, href: s.link }));
const work = [{ label: "Full experience", href: "/experience" }];
const portfolio = [{ label: "All projects", href: "/projects" }];
const aliases: Record<string, string[]> = {
  "SwiftControl Systems": ["swiftcontrol", "swift control", "swiftctl", "scheduling"],
  "Clearwater Analytics": ["clearwater", "internship", "intern", "internships"],
  "Stony Brook University": ["teaching assistant", "ta"],
  "Potter Home Education Center": ["potter"],
  IntelHawk: ["intel hawk"],
  HireLoop: ["hire loop"],
  HireCode: ["hire code"],
  "Discord Messaging Platform": ["discord"],
  "Survive the Infected": ["infected"],
  "World's Hardest Game Clone": ["hardest game"],
};

export function answer(input: string, previous?: string): Answer {
  const q = clean(input);
  const has = (term: string) => (" " + q + " ").includes(" " + clean(term) + " ");
  const matches = (name: string) => [name, ...(aliases[name] ?? [])].some(has);
  const more =
    /\b(more|there|that|it|his role|which tools|what tech|how long|when|what did|what about|how did)\b/.test(
      q,
    );
  const project = projects.find((p) => matches(p.title));
  const job = experience.find((j) => matches(j.company));
  const topic = project?.title ?? job?.company ?? (more ? previous : undefined);
  const selected = projects.find((p) => p.title === topic);
  const employer = experience.find((j) => j.company === topic);
  const unknown = {
    text: "I couldn’t find that in Raymond’s portfolio. You can ask him directly by email.",
    links: contact,
    prompts: welcome.slice(0, 3),
  };

  const about = [{ label: "Explore About", href: "/about" }];
  if (/\b(read|reading|books?|ddia|kleppmann|distributed data)\b/.test(q))
    return {
      text: "Raymond is reading Part II of Designing Data-Intensive Applications. Open the book on the About page to flip through notes about distributed data.",
      links: about,
    };
  if (/\b(interests?|hobbies|hobby|sports?|basketball|badminton|outside|fun|free time)\b/.test(q))
    return {
      text: "Raymond likes playing badminton and basketball. He’s also interested in AI, machine learning, software engineering, and building data-intensive applications.",
      links: about,
      prompts: ["What’s he reading?", "AI projects"],
    };
  if (/\b(who are you|cat|meow|kitten|pet)\b/.test(q))
    return {
      text: "Meow! I keep watch by the lake and help visitors explore Raymond’s work.",
      prompts: welcome,
    };
  if (
    /\b(salary|gpa|graduation|graduate|age|birthday|address|phone number|visa|sponsorship|availability|available|open to work|looking for|resume|cv)\b/.test(
      q,
    )
  )
    return unknown;
  if (/\b(contact|email|linkedin|reach|hire him|hire raymond|connect)\b/.test(q)) {
    return {
      text:
        "You can reach Raymond at " +
        socials.find((s) => s.name === "Email")?.link.replace("mailto:", "") +
        " or connect on LinkedIn.",
      links: contact,
    };
  }
  if (selected) {
    return {
      topic,
      text: `${selected.title}\n${selected.description}\n\nBuilt with ${selected.tech?.join(", ")}.`,
      links: [...selected.links, ...portfolio],
      prompts: ["Show projects", "Work experience"],
    };
  }
  if (employer) {
    return {
      topic,
      text: [roles([employer]), ...employer.points, employer.tech?.join(" · ")].filter(Boolean).join("\n\n"),
      links: work,
      prompts: engineering.filter((j) => j !== employer).map((j) => j.company),
    };
  }
  if (/\b(education|college|school|study|studying|degree|university|major|sbu|stony brook)\b/.test(q))
    return { text: hero.bio, prompts: ["Teaching", "Programs", "Internship"] };
  if (/\b(teach|taught|teaching|teacher|tutoring)\b/.test(q))
    return {
      text: roles(experience.filter((j) => j.group === "Teaching")),
      links: work,
      prompts: ["Teaching assistant", "Potter"],
    };
  if (/\b(mentorship|programs|mentor)\b/.test(q))
    return { text: roles(experience.filter((j) => j.group === "Programs")), prompts: ["BASTA", "CodePath"] };
  if (/\b(current|currently|now|present|latest|today)\b/.test(q) && !has("projects"))
    return answer(engineering.find((j) => j.period.includes("Present"))!.company);
  if (/\b(github|repository|repos)\b/.test(q))
    return { text: "Raymond publishes his work on GitHub.", links: [contact[0], ...portfolio] };
  const skills = [
    ...new Set([...stack.flatMap((group) => [...group.items]), ...experience.flatMap((j) => j.tech ?? [])]),
  ];
  const skill = skills
    .sort((a, b) => b.length - a.length)
    .find((s) => has(s) && !(s === "Go" && /go (to|for)/.test(q)));
  if (skill) {
    const names = [
      ...experience
        .filter(
          (j) => j.tech?.includes(skill) || j.points.some((p) => clean(p).split(" ").includes(clean(skill))),
        )
        .map((j) => j.company),
      ...projects.filter((p) => p.tech?.includes(skill)).map((p) => p.title),
    ];
    return {
      text: names.length
        ? `Raymond used ${skill} in these roles or projects.\n\n${names.join("\n")}`
        : `Raymond lists ${skill} in his stack. There isn’t a specific project example listed for it.`,
      prompts: names.length ? names.slice(0, 4) : ["Tech stack"],
      links: [...work, ...portfolio],
    };
  }
  if (/\b(projects?|portfolio|built|building|made|apps|games)\b/.test(q)) {
    const list = /\b(old|older|other|earlier|games|previous)\b/.test(q) ? earlierProjects : building;
    return {
      text: list.map((p) => p.title + "\n" + p.description).join("\n\n"),
      links: portfolio,
      prompts: [...list.map((p) => p.title), ...(list === building ? ["Earlier projects"] : [])],
    };
  }
  if (/\b(ai|machine learning|llm|agentic)\b/.test(q))
    return {
      text: "Raymond built an AI monitoring system at Clearwater Analytics. His projects also include HireCode for coding interviews and Plutus for stock research.",
      prompts: ["Clearwater", "HireCode", "Plutus"],
    };
  if (/\b(skills?|stack|languages|tech|technologies|tools|frameworks|programming|infrastructure)\b/.test(q)) {
    const group = stack.find((g) => has(g.label));
    return {
      text: (group ? [group] : stack).map((g) => g.label + "\n" + g.items.join(", ")).join("\n\n"),
      links: [{ label: "See stack", href: "/#stack" }],
    };
  }
  if (
    /\b(work|worked|works|jobs?|roles?|experience|career|companies|employers|employment|backend|professional)\b/.test(
      q,
    )
  )
    return { text: roles(engineering), links: work, prompts: engineering.map((j) => j.company) };
  if (/\b(hi|hey|hello|location|based|live|who|about|background|introduce|raymond)\b/.test(q))
    return {
      text:
        "Raymond is a software engineer based in New York. He builds full-stack software and AI developer tools. " +
        hero.bio,
      prompts: welcome,
    };
  return unknown;
}
