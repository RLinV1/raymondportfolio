export const navItems = [
  { name: "Experience", link: "/experience" },
  { name: "Projects", link: "/projects" },
];

export const socials = [
  { name: "GitHub", link: "https://github.com/RLinv1" },
  { name: "LinkedIn", link: "https://www.linkedin.com/in/raymond-lin-796b8326b/" },
  { name: "Email", link: "mailto:rlin7289@gmail.com" },
];

export const hero = {
  name: "Raymond Lin",
  tagline: "Software engineer in New York. Computer Science Honors at Stony Brook University.",
  intro: [
    "Since 2022 I've worked on backend services at SwiftControl Systems, including the scheduling service used by 300+ staff and 5,800+ students and the authorization system for a Kubernetes deployment platform.",
    "In summer 2026 I interned at Clearwater Analytics, where I built an agentic monitoring system that connects Claude to OpenSearch logs and Dynatrace metrics to find why a data ingestion failed and suggest a fix.",
  ],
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

type Project = {
  title: string;
  year: string;
  description: string;
  tech: string[];
  link: string;
  repo?: string;
  // shorter description for the home page
  summary?: string;
};

export const projects: Project[] = [
  {
    title: "Flow",
    year: "2026",
    description:
      "Multi-agent SDLC platform where users compose their own agent pipelines: chained Claude agents turn a Jira ticket into reviewed, tested code and an OWASP Top 10-mapped security report, streaming every agent's output live over SSE. Built and tested through a GitHub Actions CI/CD pipeline.",
    tech: ["Python", "FastAPI", "Claude API", "React", "PostgreSQL", "Docker"],
    link: "https://github.com/RLinV1/Flow-Agentic",
  },
  {
    title: "Plutus",
    year: "2026",
    description:
      "AI financial-advisor assistant that answers plain-English stock and portfolio questions by driving Claude over a 22-tool MCP server, fusing live market data, recent news, and a RAG knowledge library. Includes a portfolio analytics engine and a stress-test scenario lab, with a FastAPI backend pushing alerts over WebSocket to React, deployed on AWS via GitHub Actions.",
    tech: ["Python", "MCP", "RAG", "FastAPI", "WebSocket", "React", "AWS"],
    link: "https://github.com/RLinV1/Plutus",
  },
  {
    title: "Discord Messaging Platform",
    year: "2026",
    description:
      "Cloud microservices chat platform built by a 4-person team, deployed across 14 instances behind Nginx, serving 5,700+ users at a peak of 331 msg/s with p95 under 1s delivery. Runs on Cassandra, Redis pub/sub, and OpenSearch, provisioned end-to-end with Ansible.",
    tech: ["Next.js", "Fastify", "Cassandra", "Redis", "OpenSearch", "Ansible"],
    link: "https://github.com/PluralV/group9-not-discord",
  },
];

export const building: Project[] = [
  {
    title: "Plutus",
    year: "2026",
    description:
      "AI financial-advisor assistant that answers plain-English stock and portfolio questions by driving Claude over a 22-tool MCP server, fusing live market data, recent news, and a RAG knowledge library. Includes a portfolio analytics engine and a stress-test scenario lab, with a FastAPI backend pushing alerts over WebSocket to React, deployed on AWS via GitHub Actions.",
    tech: ["Python", "MCP", "RAG", "FastAPI", "WebSocket", "React", "AWS"],
    summary:
      "An AI financial-advisor assistant. Claude answers plain-English stock and portfolio questions through a 22-tool MCP server that pulls live market data, recent news, and a RAG knowledge library.",
    link: "https://plutustrading.tech",
    repo: "https://github.com/RLinV1/Plutus",
  },
  {
    title: "swiftctl-graph",
    year: "2026",
    description:
      "An AI context layer for software architecture: a structured knowledge graph that exposes your system to coding agents (Claude Code, Cursor) over MCP, giving them dependency-aware reasoning and instant change-impact analysis. Built on Go, GraphQL, and PostgreSQL with an interactive Angular and Cytoscape.js graph UI.",
    tech: ["Go", "GraphQL", "PostgreSQL", "MCP", "Angular"],
    summary:
      "A knowledge graph of a system's architecture that coding agents (Claude Code, Cursor) query over MCP to trace dependencies and see what a change would affect. Go, GraphQL, and PostgreSQL, with an Angular and Cytoscape.js graph UI.",
    link: "https://graph.swiftctl.com/welcome",
  },
];

export const minorProjects = [
  {
    title: "Survive the Infected",
    description: "Endless bullet-hell game built with Java and LibGDX.",
    link: "https://github.com/RLinV1/Survive-the-Infected",
  },
  {
    title: "World's Hardest Game Clone",
    description: "Java remake of the classic browser game.",
    link: "https://github.com/RLinV1/World-Hardest-Game-Clone",
  },
];

export const stack = [
  {
    label: "Languages",
    items: ["Java", "Python", "TypeScript", "JavaScript", "Go", "Kotlin", "C", "SQL", "Bash"],
  },
  {
    label: "Frameworks",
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
];
