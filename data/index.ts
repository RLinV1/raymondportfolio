export const navItems = [
  { name: "experience", link: "/experience" },
  { name: "projects", link: "/projects" },
];

export const socials = [
  { name: "GitHub", link: "https://github.com/RLinv1" },
  { name: "LinkedIn", link: "https://www.linkedin.com/in/raymond-lin-796b8326b/" },
  { name: "Email", link: "mailto:rlin7289@gmail.com" },
];

export const hero = {
  eyebrow: "Software Engineer · New York",
  name: "Raymond Lin",
  lede: "I build full-stack software and AI developer tools.",
  bio: "Computer Science Honors student at Stony Brook University.",
  now: "Currently building HireLoop and HireCode.",
};

type Job = {
  company: string;
  role: string;
  period: string;
  group: "Engineering" | "Programs" | "Teaching";
  points: string[];
  // phrases inside points that should render as links
  links?: Record<string, string>;
  tech?: string[];
};

export const experience: Job[] = [
  {
    company: "SwiftControl Systems",
    role: "Software Engineer",
    period: "Nov 2022 – Present",
    group: "Engineering",
    points: [
      "Led backend work on the core scheduling service (Go, PostgreSQL, Docker, Kubernetes), used by 300+ staff and 5,800+ students at 96% uptime.",
      "Worked on the policy-based authorization system for a Kubernetes deployment platform, on a Scrum team of 5+ engineers.",
      "Test and fix swiftctl-graph, a Go and GraphQL architecture graph that AI coding agents query over MCP, with an Angular and Cytoscape.js front end.",
    ],
    links: { "swiftctl-graph": "https://graph.swiftctl.com/welcome" },
    tech: ["Go", "PostgreSQL", "GraphQL", "Kubernetes", "Angular", "MCP"],
  },
  {
    company: "Clearwater Analytics",
    role: "Software Development Engineer Intern",
    period: "Jun – Aug 2026",
    group: "Engineering",
    points: [
      "Built an agentic monitoring system end to end that replaced manual triage of data-ingestion failures across several data sources.",
      "Connected Claude to OpenSearch logs and Dynatrace metrics through MCP servers, so it finds the root cause of a failed ingestion and suggests a fix.",
      "Wrote the backend in Kotlin and Quarkus with Caffeine caching, correlating failure signals across SQL and NoSQL stores.",
      "Deployed the service to EKS, with CI/CD through CloudBees and ArgoCD.",
    ],
    tech: ["Kotlin", "Quarkus", "Claude", "MCP", "OpenSearch", "Dynatrace", "EKS", "CloudBees", "ArgoCD"],
  },
  {
    company: "IntelHawk",
    role: "Software Developer",
    period: "Jan – Mar 2026",
    group: "Engineering",
    points: [
      "Built keyword alerts on Next.js API routes and MongoDB: the system watches social media posts for terms a user picks and notifies them through NodeMailer (SMTP) and QStash.",
      "Built target-profile reports with summary findings, the top matching posts with source links, timestamps, and risk scores, deduplicated across alert cycles.",
    ],
    tech: ["Next.js", "MongoDB", "NodeMailer", "QStash"],
  },
  {
    company: "EV Buddy",
    role: "Web Development Intern",
    period: "Aug – Oct 2025",
    group: "Engineering",
    points: [
      "Built the evbuddy.net front end in React, with a responsive layout and accessibility fixes.",
    ],
    links: { "evbuddy.net": "https://evbuddy.net" },
    tech: ["React", "JavaScript", "CSS"],
  },
  {
    company: "CodePath",
    role: "AI301 Student",
    period: "Jun – Aug 2026",
    group: "Programs",
    points: [
      "Contributed to open-source projects with Claude Code in a course on AI-assisted development.",
    ],
  },
  {
    company: "BASTA",
    role: "Software Engineering Mentee",
    period: "Oct – Dec 2025",
    group: "Programs",
    points: [
      "One of 250 students picked from 2,100+ applicants for a 10-week mentorship with a Google software engineer, covering data structures, algorithms, and technical interviews.",
    ],
  },
  {
    company: "Stony Brook University",
    role: "Teaching Assistant, Intro to Java",
    period: "Jan – May 2025",
    group: "Teaching",
    points: [
      "Ran lab sections, walking groups of 15–20 students through programming exercises.",
    ],
  },
  {
    company: "Potter Home Education Center",
    role: "Teacher",
    period: "Jul – Aug 2023",
    group: "Teaching",
    points: [
      "Taught Common Core and STEM subjects to students entering 5th and 6th grade, alongside a supervisor and a co-teacher.",
    ],
  },
];

export type PortfolioProject = {
  title: string;
  year?: string;
  description: string;
  tech?: string[];
  links: { href: string; label: string; ariaLabel?: string }[];
};

export const building: PortfolioProject[] = [
  {
    title: "HireLoop",
    year: "2026",
    description:
      "An MIT-licensed, open-source toolkit for finding jobs, tailoring résumés, and tracking applications.",
    tech: ["Next.js", "FastAPI", "Supabase", "Docker"],
    links: [{ label: "HireLoop on GitHub", href: "https://github.com/RLinV1/HireLoop" }],
  },
  {
    title: "HireCode",
    year: "2026",
    description:
      "An MIT-licensed, open-source app for practicing AI-assisted coding interviews in real codebases.",
    tech: ["Python", "TypeScript", "Java", "Spring Boot"],
    links: [{ label: "HireCode on GitHub", href: "https://github.com/RLinV1/HireCode" }],
  },
  {
    title: "Plutus",
    year: "2026",
    description:
      "Research stocks in plain English, analyze your portfolio, and stress-test it against market scenarios.",
    tech: ["Python", "MCP", "RAG", "FastAPI", "WebSocket", "React", "AWS"],
    links: [{ label: "GitHub", href: "https://github.com/RLinV1/Plutus", ariaLabel: "View Plutus on GitHub" }],
  },
];

export const earlierProjects: PortfolioProject[] = [
  {
    title: "swiftctl-graph",
    year: "2026",
    description: "Architecture graphs that AI coding tools can query over MCP.",
    tech: ["Go", "GraphQL", "PostgreSQL", "MCP", "Angular"],
    links: [
      {
        label: "Live site",
        href: "https://graph.swiftctl.com/welcome",
        ariaLabel: "Visit swiftctl-graph live site",
      },
    ],
  },
  {
    title: "Flow",
    year: "2026",
    description: "AI agents turn Jira tickets into reviewed, tested code.",
    tech: ["Python", "FastAPI", "Claude API", "React", "PostgreSQL", "Docker"],
    links: [],
  },
  {
    title: "Discord Messaging Platform",
    year: "2026",
    description: "Cloud chat platform that served 5,700+ users.",
    tech: ["Next.js", "Fastify", "Cassandra", "Redis", "OpenSearch", "Ansible"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/PluralV/group9-not-discord",
        ariaLabel: "View Discord Messaging Platform on GitHub",
      },
    ],
  },
  {
    title: "Survive the Infected",
    description: "Endless bullet-hell game built with Java and LibGDX.",
    tech: ["Java", "LibGDX"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/RLinV1/Survive-the-Infected",
        ariaLabel: "View Survive the Infected on GitHub",
      },
    ],
  },
  {
    title: "World's Hardest Game Clone",
    description: "Java remake of the classic browser game.",
    tech: ["Java"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/RLinV1/World-Hardest-Game-Clone",
        ariaLabel: "View World's Hardest Game Clone on GitHub",
      },
    ],
  },
];

export const stack = [
  {
    label: "Languages",
    hue: "amber",
    items: ["Java", "Python", "TypeScript", "JavaScript", "Go", "Kotlin", "C", "SQL", "Bash"],
  },
  {
    label: "Frameworks",
    hue: "cobalt",
    items: [
      "React",
      "Next.js",
      "Angular",
      "Spring Boot",
      "FastAPI",
      "Express",
      "Quarkus",
      "Tailwind CSS",
      "GraphQL",
    ],
  },
  {
    label: "Infrastructure",
    hue: "sage",
    items: [
      "AWS",
      "Docker",
      "Kubernetes",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "Cassandra",
      "ArgoCD",
      "GitHub Actions",
      "Firebase",
      "Supabase",
    ],
  },
  {
    label: "AI & Machine Learning",
    hue: "sage",
    items: ["Claude Code", "Codex", "MCP Servers", "Prompt Engineering", "Machine Learning", "NLP", "RAG"],
  },
];
