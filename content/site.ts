/**
 * Single source of truth for all copy on the site.
 * Inline emphasis uses **double asterisks** and is rendered by <Rich />.
 * Anything in [BRACKETS] is a placeholder to replace before launch.
 * Items marked `placeholder: true` only show in local development, never on the live site.
 */

export type ProjectVisual = "thinksync" | "finax" | "lexiq";

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  problem: string;
  built: string;
  /** One measurable outcome, a demo, or a live link. Keep "[ADD RESULT]" until you have one. */
  result: string;
  stack: string[];
  links: { caseStudy?: string; github?: string; live?: string };
  visual: ProjectVisual;
};

export type StackGroupKey = "languages" | "aiml" | "dev" | "data";

export type StopId = "summit" | "ridge" | "gates" | "glacier" | "basecamp" | "lodge";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const site = {
  name: "Nishok",
  handle: "nishhz",
  role: "AI & Software Engineer — CSE (AIML) Student",
  location: "India",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  email: "rknishok@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nishok22-max.github.io/nishin-portfolio",
  links: {
    github: "https://github.com/nishok22-max",
    resume: `${basePath}/resume.pdf`,
  },
  available: true,

  meta: {
    title: "Nishok — AI & Software Engineer",
    description:
      "Nishok is a CSE-AIML student building AI systems, full-stack products, and interactive interfaces — focused on the gap between “it works” and “it actually works well.”",
  },

  /** The six stops on the slope, top to bottom. Labels show in the stop rail. */
  stops: [
    { id: "summit", index: "01", name: "Summit", section: "Intro" },
    { id: "ridge", index: "02", name: "Ridge", section: "About" },
    { id: "gates", index: "03", name: "Slalom gates", section: "Work" },
    { id: "glacier", index: "04", name: "Glacier", section: "Skills" },
    { id: "basecamp", index: "05", name: "Base camp", section: "Proof" },
    { id: "lodge", index: "06", name: "Lodge", section: "Contact" },
  ] as { id: StopId; index: string; name: string; section: string }[],

  /* ── 01 Summit ─────────────────────────────────────────────── */
  summit: {
    role: "AI & Software Engineer",
    pitch: "I build intelligent systems that feel simple.",
    support: "CSE (AIML) student turning RAG, multimodal AI and full-stack work into products people can actually use.",
    ctaPrimary: "View my work",
    ctaSecondary: "GitHub",
  },

  /* ── 02 Ridge ──────────────────────────────────────────────── */
  ridge: {
    title: "Who's on the slope",
    paragraphs: [
      "I'm a CSE-AIML student who builds at the intersection of **artificial intelligence and software engineering** — RAG systems, multimodal AI, backend architecture, and modern web apps.",
      "I'm drawn to problems without an obvious answer, where **data, models, architecture, UX and real-world constraints** all have to be solved at the same time.",
    ],
    bubble: {
      before: "I work in the gap between",
      rough: "“it works”",
      clean: "“it actually works well.”",
      after: "Bad input, latency, failure cases, scale, usability, trust — that's where a prototype becomes a product.",
    },
    portrait: `${basePath}/portrait.jpg` as string | null,
    portraitAlt: "Portrait of Nishok",
  },

  /* ── 03 Slalom gates ───────────────────────────────────────── */
  gates: {
    title: "Projects I've built",
    lead: "Each gate is one project: the problem, what I built, and what it does.",
  },

  projects: [
    {
      slug: "thinksync",
      title: "ThinkSync / Aetheris OS",
      tagline: "A multimodal AI research environment.",
      problem: "AI research tools scatter context across chats, files and code, so results are hard to trace or repeat.",
      built:
        "One workspace combining **multi-agent orchestration, RAG, multimodal understanding, code intelligence and memory**, so every answer is structured, contextual and inspectable.",
      result: "[ADD RESULT — e.g. a metric, a demo GIF, or a live link]",
      stack: ["React", "TypeScript", "FastAPI", "Gemini", "AWS Bedrock", "Groq", "Supabase", "pgvector"],
      links: {},
      visual: "thinksync",
    },
    {
      slug: "finax",
      title: "FinaX / Liquidation Shield",
      tagline: "Autonomous protection for DeFi positions on the edge.",
      problem: "Leveraged Aave V3 positions get liquidated in seconds when prices move, faster than a person can react.",
      built:
        "A Solidity vault plus a Python/FastAPI keeper that watches position health, simulates the fix and **flash-repays in a single transaction**, with an in-flight lock and a circuit breaker so the worker can't run away.",
      result: "[ADD RESULT — e.g. test coverage, simulated losses avoided, or a testnet demo]",
      stack: ["Solidity", "Foundry", "Python", "FastAPI", "Aave V3", "Uniswap V3", "Chainlink", "Arbitrum"],
      links: { github: "https://github.com/nishok22-max/FinaX" },
      visual: "finax",
    },
    {
      slug: "lexiq",
      title: "LexIQ",
      tagline: "Legal contracts, reviewed and negotiated by AI.",
      problem: "Contract review is slow and expensive, and generic chatbots invent answers instead of citing the clause.",
      built:
        "A CPU-friendly pipeline that **classifies clauses, scores risk and answers questions grounded in the contract**, then an agent drafts a Negotiation Brief behind a human-approval gate. Answers cite their source or refuse.",
      result: "[ADD RESULT — e.g. clause-classification accuracy across the 41 CUAD types]",
      stack: ["Python", "FastAPI", "Streamlit", "scikit-learn", "DistilBERT", "spaCy", "FAISS", "Ollama", "MCP"],
      links: { github: "https://github.com/nishok22-max/lexiq" },
      visual: "lexiq",
    },
  ] as Project[],

  /* ── 04 Glacier ────────────────────────────────────────────── */
  glacier: {
    title: "What's under the ice",
    lead: "The skills underneath every project.",
    capabilities: [
      {
        title: "AI systems",
        body: "RAG pipelines, multimodal apps, intelligent assistants, semantic search and AI-powered workflows.",
      },
      {
        title: "Full-stack products",
        body: "Web apps with React, TypeScript, Python, FastAPI, Node.js, databases, APIs and cloud infrastructure.",
      },
      {
        title: "Data & ML",
        body: "Preprocessing, EDA, feature engineering, classical ML, deep learning, embeddings and model evaluation.",
      },
      {
        title: "Interactive experiences",
        body: "Interfaces where animation and interaction are part of the product, not decoration added afterwards.",
      },
    ],
    approachTitle: "How I take a run",
    approach: [
      { title: "Understand", body: "What is actually being solved?" },
      { title: "Design", body: "What should it feel like to the user?" },
      { title: "Build", body: "How do AI, backend, data and UI fit?" },
      { title: "Test", body: "What breaks, what's wrong, what's slow?" },
      { title: "Refine", body: "Cut complexity, keep improving." },
    ],
  },

  stack: {
    languages: { label: "Languages", items: ["Python", "Java", "C", "SQL", "TypeScript", "Solidity"] },
    aiml: {
      label: "AI / ML",
      items: ["Machine learning", "Deep learning", "Embeddings", "RAG", "Semantic search", "Computer vision", "NLP"],
    },
    dev: { label: "Development", items: ["React", "FastAPI", "Flask", "Node.js", "Foundry"] },
    data: {
      label: "Data",
      items: ["NumPy", "Pandas", "scikit-learn", "PostgreSQL", "pgvector", "Qdrant", "FAISS"],
    },
  } satisfies Record<StackGroupKey, { label: string; items: string[] }>,

  /* ── 05 Base camp ──────────────────────────────────────────── */
  basecamp: {
    title: "Proof from the slope",
    lead: "Things you can check for yourself.",
    facts: [
      { value: "3", label: "end-to-end systems built", detail: "AI research, DeFi automation and legal AI", placeholder: false },
      { value: "2", label: "projects open on GitHub", detail: "FinaX and LexIQ — read the code", placeholder: false },
      { value: "[#]", label: "[Hackathons / competitions]", detail: "[Event name, placing, year]", placeholder: true },
      { value: "[#]", label: "[Certifications]", detail: "[Issuer, course, year]", placeholder: true },
    ],
    quotes: [
      {
        text: "[A short quote from a mentor, teammate or professor about working with you.]",
        name: "[Name]",
        role: "[Role, organisation]",
        placeholder: true,
      },
      {
        text: "[A second quote — ideally about a specific project or result.]",
        name: "[Name]",
        role: "[Role, organisation]",
        placeholder: true,
      },
    ],
  },

  /* ── 06 Lodge ──────────────────────────────────────────────── */
  lodge: {
    title: "Have an idea worth building?",
    body: "I'm always up for interesting problems, ambitious projects, collaborations and opportunities to build.",
    copyHint: "Copy email",
    copied: "Copied ✓",
    timeLabel: "Local time",
    backToTop: "Back to the summit",
  },
};

export type Site = typeof site;

/** Show placeholder items while developing; hide them on the live (production) site. */
export const showPlaceholders = process.env.NODE_ENV !== "production";
