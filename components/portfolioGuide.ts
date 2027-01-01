import { building, earlierProjects, experience, hero, socials, stack } from "@/data";

const projects = [...building, ...earlierProjects];
const engineering = experience.filter((job) => job.group === "Engineering");
const jobNotes: Record<string, string> = {
  "SwiftControl Systems":
    "He led backend work on scheduling for 5,800+ students and 300+ staff at SwiftControl.",
  "Clearwater Analytics":
    "At Clearwater, he built an AI tool to trace failed data imports using logs and metrics.",
  IntelHawk: "He built keyword alerts and social media reports at IntelHawk.",
  CodePath: "He used Claude Code to contribute to open source in CodePath’s AI301 course.",
  BASTA: "A Google engineer mentored him on algorithms and technical interviews through BASTA.",
  "Stony Brook University": "He taught Java labs for groups of 15–20 students at Stony Brook.",
  "Potter Home Education Center": "He taught STEM to rising fifth and sixth graders at Potter.",
};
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

type Reply = Answer & { alternatives?: string[] };

function answer(input: string, previous?: string, robot = false): Reply {
  const q = clean(input);
  const has = (term: string) => (" " + q + " ").includes(" " + clean(term) + " ");
  const matches = (name: string) => [name, ...(aliases[name] ?? [])].some(has);
  const tools = /\b(tools?|tech|stack|technologies|built with|languages)\b/.test(q);
  const dates = /\b(when|dates?|how long|period)\b/.test(q);
  const more =
    dates ||
    has("which tools") ||
    has("what tools") ||
    has("what stack") ||
    /\b(more|there|that|it|his role|which tools|what tech|how long|when|what did|what about|how did)\b/.test(
      q,
    );
  const project = projects.find((p) => matches(p.title));
  const job = experience.find((j) => matches(j.company));
  const topic = project?.title ?? job?.company ?? (more ? previous : undefined);
  const selected = projects.find((p) => p.title === topic);
  const employer = experience.find((j) => j.company === topic);
  const unknown = {
    text: "I’m not sure. Ask Raymond?",
    alternatives: [
      "I can help with his work, projects or hobbies.",
      "That’s one for Raymond. Try his email.",
    ],
    links: contact,
    prompts: welcome.slice(0, 3),
  };

  const about = [{ label: "Explore About", href: "/about" }];
  if (/\b(consistent hashing|shard|sharding|shards)\b/.test(q))
    return {
      text: "Sharding splits records across servers. Consistent hashing limits how many records move when servers change.",
      alternatives: [
        "Each record lands on a ring. Follow it clockwise to find the server that stores it.",
        "In Data, adding shard D moves four of the 24 records. The others stay put.",
      ],
      links: about,
    };
  if (/\b(what is|what s|explain|how does|how do)\b/.test(q)) {
    if (/\b(agents?|agentic)\b/.test(q))
      return {
        text: "An agent picks its next step from what it observes. For a failed import, it might check logs, then compare metrics.",
        alternatives: [
          "An agent can use a tool, inspect the result and decide what to do next.",
          "An agent can take several steps toward a goal. Flow uses agents to write and test code.",
        ],
      };
    if (/\b(ml|machine learning|neural networks?|digits?)\b/.test(q))
      return {
        text: "The network learns from handwritten digits. The 16 nodes you see are its last hidden layer, just before it scores digits 0 through 9.",
        alternatives: [
          "Try drawing a 7 in ML. Each node reacts to a different mix of pixels.",
          "The last layer scores ten choices. The largest score is the network’s guess.",
        ],
        links: about,
      };
    if (has("ai"))
      return {
        text: "AI software can recognize patterns and make decisions, like picking the most likely cause of a failed import.",
      };
    if (has("mcp"))
      return {
        text: "MCP lets an AI client discover tools and request data from services like a log search engine.",
      };
  }
  if (/\b(read|reading|books?|ddia|kleppmann|distributed data)\b/.test(q))
    return {
      text: "He’s reading Part II of Designing Data-Intensive Applications.",
      alternatives: [
        "He’s on the distributed data chapters of DDIA.",
        "He’s reading about replication and partitioning in DDIA Part II.",
      ],
      links: about,
    };
  if (/\b(interests?|hobbies|hobby|sports?|basketball|badminton|outside|fun|free time)\b/.test(q))
    return {
      text: "Badminton, basketball, AI and data systems.",
      alternatives: ["He plays basketball and badminton. Try both on the rooftop."],
      links: about,
      prompts: ["What’s he reading?", "AI projects"],
    };
  if (/\b(who are you|cat|meow|kitten|pet)\b/.test(q))
    return {
      text: robot ? "I’m the rooftop robot. Ask me about AI or Raymond’s work." : "Meow! I’m Raymond’s cat.",
      alternatives: [
        robot
          ? "I explain the demos. The cat handles lake patrol."
          : "I watch the lake while Raymond writes code.",
      ],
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
      text: "Email him at " + socials.find((s) => s.name === "Email")?.link.replace("mailto:", "") + ".",
      links: contact,
    };
  }
  if (selected) {
    return {
      topic,
      text: tools ? (selected.tech?.join(", ") ?? selected.description) : selected.description,
      alternatives:
        !tools && selected.tech
          ? [selected.title + " uses " + selected.tech.slice(0, 4).join(", ") + "."]
          : [],
      links: selected.links.length ? selected.links : portfolio,
      prompts: ["Which tools?", "Show projects"],
    };
  }
  if (employer) {
    return {
      topic,
      text: dates
        ? employer.company + " · " + employer.period
        : tools && employer.tech
          ? employer.tech.join(", ")
          : has("his role")
            ? employer.role + " at " + employer.company
            : (jobNotes[employer.company] ?? employer.role),
      alternatives:
        dates || tools || has("his role")
          ? []
          : [
              employer.role + " at " + employer.company + " · " + employer.period,
              ...(employer.tech
                ? ["At " + employer.company + ", he used " + employer.tech.slice(0, 3).join(", ") + "."]
                : []),
            ],
      links: work,
      prompts: ["When?", ...(employer.tech ? ["Which tools?"] : []), "Work experience"],
    };
  }
  if (/\b(education|college|school|study|studying|degree|university|major|sbu|stony brook)\b/.test(q))
    return { text: hero.bio, prompts: ["Teaching", "Programs", "Internship"] };
  if (/\b(teach|taught|teaching|teacher|tutoring)\b/.test(q))
    return {
      text: "He taught Java labs at Stony Brook and STEM at Potter.",
      links: work,
      prompts: ["Teaching assistant", "Potter"],
    };
  if (/\b(mentorship|programs|mentor)\b/.test(q))
    return {
      text: "CodePath for AI development and BASTA for engineering mentorship.",
      prompts: ["BASTA", "CodePath"],
    };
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
      text: names.length ? skill + " · " + names.slice(0, 3).join(", ") : skill + " is in his toolkit.",
      prompts: names.length ? names.slice(0, 4) : ["Tech stack"],
      links: [...work, ...portfolio],
    };
  }
  if (/\b(projects?|portfolio|built|building|made|apps|games)\b/.test(q) && !has("ai")) {
    const list = /\b(old|older|other|earlier|games|previous)\b/.test(q) ? earlierProjects : building;
    return {
      text:
        list === building
          ? "HireLoop for job searches, HireCode for interviews and Plutus for stock research."
          : "He’s built developer tools, a chat platform and two games.",
      alternatives:
        list === building
          ? [
              "Try HireLoop’s job board or solve a coding challenge in HireCode.",
              "Plutus explores stocks. HireLoop and HireCode help with job searches.",
            ]
          : ["Flow turns Jira tickets into code. His chat platform served 5,700+ users."],
      links: portfolio,
      prompts: [...list.map((p) => p.title), ...(list === building ? ["Earlier projects"] : [])],
    };
  }
  if (/\b(ai|machine learning|llm|agentic)\b/.test(q))
    return {
      text: "He built an AI tool at Clearwater to diagnose failed data imports.",
      alternatives: [
        "At Clearwater, Claude could check logs and metrics through MCP.",
        "Raymond’s Flow project uses AI agents to turn Jira tickets into tested code.",
      ],
      prompts: ["Clearwater", "HireCode", "Plutus"],
    };
  if (/\b(skills?|stack|languages|tech|technologies|tools|frameworks|programming|infrastructure)\b/.test(q)) {
    const group = stack.find((g) => has(g.label));
    return {
      text: group ? group.items.join(", ") : "Go, Python, TypeScript, React, PostgreSQL and Kubernetes.",
      alternatives: group
        ? []
        : [
            "He builds APIs with Go and Python and web apps with React.",
            "His infrastructure stack includes AWS, Docker and Kubernetes.",
          ],
      prompts: group ? welcome : ["Languages", "Frameworks", "Infrastructure"],
      links: [{ label: "See stack", href: "/#stack" }],
    };
  }
  if (
    /\b(work|worked|works|jobs?|roles?|experience|career|companies|employers|employment|backend|professional)\b/.test(
      q,
    )
  )
    return {
      text: "He’s a software engineer at SwiftControl. He also worked at Clearwater Analytics and IntelHawk.",
      links: work,
      alternatives: [
        "His work spans scheduling at SwiftControl, data imports at Clearwater and alerts at IntelHawk.",
        "He builds backend services at SwiftControl and interned at Clearwater in 2026.",
      ],
      prompts: engineering.map((j) => j.company),
    };
  if (/\b(hi|hey|hello|location|based|live|who|about|background|introduce|raymond)\b/.test(q))
    return {
      text: "Raymond’s a New York software engineer building full-stack apps and AI tools.",
      alternatives: [hero.bio, "He builds software in New York and plays badminton and basketball."],
      prompts: welcome,
    };
  return unknown;
}

// Keep each conversation independent and rotate related facts on repeated questions.
export function createGuide(robot = false) {
  const turns = new Map<string, number>();
  return (input: string, previous?: string): Answer => {
    const { alternatives, ...result } = answer(input, previous, robot);
    if (!alternatives?.length) return result;
    const turn = turns.get(result.text) ?? 0;
    turns.set(result.text, turn + 1);
    return { ...result, text: [result.text, ...alternatives][turn % (alternatives.length + 1)] };
  };
}
