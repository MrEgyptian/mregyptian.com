import type { SiteIconName } from "../components/site-icon";

export type HomePageContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  primaryAction: string;
  secondaryAction: string;
  approachEyebrow: string;
  approachSteps: { number: string; label: string }[];
  approachFooter: string;
  focusEyebrow: string;
  focusTitle: string;
  focusLink: string;
  focusAreas: {
    number: string;
    title: string;
    icon: SiteIconName;
    description: string;
  }[];
  workEyebrow: string;
  workTitle: string;
  workDescription: string;
  workLink: string;
  workCardEyebrow: string;
  workCardTitle: string;
  workCardDescription: string;
  workCardLink: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutLink: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesDescription: string;
  servicesLink: string;
  contactEyebrow: string;
  contactTitle: string;
  contactDescription: string;
  contactLink: string;
};

export type AboutPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
  principles: { title: string; icon: SiteIconName; description: string }[];
  brandEyebrow: string;
  brandLine: string;
  focusEyebrow: string;
  focusTitle: string;
  focusDescription: string;
};

export type ProjectsPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
  projects: {
    name: string;
    description: string;
    image: string;
    imageAlt: string;
    technologies: string[];
  }[];
  footnote: string;
  contactAction: string;
  githubAction: string;
};

export type ServicesPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
  services: {
    number: string;
    title: string;
    icon: SiteIconName;
    description: string;
  }[];
  calloutTitle: string;
  calloutDescription: string;
  calloutAction: string;
};

export type SkillsPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
};

export type BlogPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
  emptyEyebrow: string;
  emptyTitle: string;
  emptyDescription: string;
  linkLabel: string;
};

export type ContactPageContent = {
  eyebrow: string;
  title: string;
  introduction: string;
  contacts: {
    label: string;
    icon: SiteIconName;
    value: string;
    href: string;
    note: string;
  }[];
  securityNote: string;
};

export type PrivacyPageContent = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
};

export type PageContentMap = {
  home: HomePageContent;
  about: AboutPageContent;
  projects: ProjectsPageContent;
  services: ServicesPageContent;
  skills: SkillsPageContent;
  blog: BlogPageContent;
  contact: ContactPageContent;
  privacy: PrivacyPageContent;
};

export type PageContentKey = keyof PageContentMap;

export const privacyRequiredDisclosures = [
  "Contact form messages include the name, email address, subject, and message you submit, plus a random user ID generated for that submission. They are sent to the site's configured Telegram destinations so the site owner can reply. Message contents and submission IDs are not saved in the site's database. A one-way IP digest is used for abuse prevention and removed after one day.",
  "Browser fingerprinting is optional and only occurs if you select the checkbox on the contact form. Your browser computes a SHA-256 digest from a canvas rendering and selected browser/device attributes, and sends that digest with your message to the configured Telegram destinations. It may act as a pseudonymous browser identifier; hashing does not make it anonymous. The site does not store the raw inputs or the digest in its database.",
];

export const pageContentDefaults: PageContentMap = {
  home: {
    heroEyebrow: "SOFTWARE & WEB SOLUTIONS",
    heroTitle: "I build software that",
    heroHighlight: "solves real problems.",
    heroDescription:
      "I'm a software engineer focused on full-stack web development, backend systems, messaging bots, AI integrations, Python automation, and practical technical solutions.",
    primaryAction: "Explore my work",
    secondaryAction: "Get in touch",
    approachEyebrow: "THE APPROACH",
    approachSteps: [
      { number: "01", label: "Understand the problem" },
      { number: "02", label: "Build with purpose" },
      { number: "03", label: "Keep improving" },
    ],
    approachFooter: "Building. Automating. Engineering.",
    focusEyebrow: "TECHNICAL FOCUS",
    focusTitle: "From interface to infrastructure.",
    focusLink: "Explore focus areas",
    focusAreas: [
      {
        number: "01",
        title: "Web applications",
        icon: "web",
        description:
          "Thoughtful, responsive interfaces backed by practical full-stack engineering.",
      },
      {
        number: "02",
        title: "Backend & APIs",
        icon: "backend",
        description:
          "Node.js services and integrations shaped around real product needs.",
      },
      {
        number: "03",
        title: "Python & automation",
        icon: "automation",
        description:
          "Useful scripts and tools that make repetitive work easier to manage.",
      },
      {
        number: "04",
        title: "Systems & security",
        icon: "security",
        description:
          "Linux, networking, and security-minded development with authorized testing only.",
      },
      {
        number: "05",
        title: "Messaging bots & AI",
        icon: "automation",
        description:
          "Telegram, WhatsApp, and Discord bot integrations with carefully scoped AI features.",
      },
    ],
    workEyebrow: "SELECTED WORK",
    workTitle: "Real work, clearly represented.",
    workDescription:
      "The Projects page currently contains illustrative bot concepts and replaceable mockups, not claims of completed work.",
    workLink: "Visit GitHub",
    workCardEyebrow: "CONCEPTS / 03",
    workCardTitle: "Messaging bot examples.",
    workCardDescription:
      "Explore sample Telegram, WhatsApp, and Discord bot interfaces. The images and descriptions are placeholders until real project case studies are ready.",
    workCardLink: "View concept previews",
    aboutEyebrow: "A LITTLE ABOUT ME",
    aboutTitle: "Curious about how the whole system works.",
    aboutDescription:
      "My interests span full-stack development, Node.js, Python, Linux, automation, networking, and web security.",
    aboutLink: "More about me",
    servicesEyebrow: "SERVICES",
    servicesTitle: "Practical help, scoped to the problem.",
    servicesDescription:
      "Websites, messaging bots, AI integrations, and automation—starting with a clear goal and agreed scope.",
    servicesLink: "Explore services",
    contactEyebrow: "LET'S TALK",
    contactTitle: "Have a project in mind?",
    contactDescription:
      "Tell me what you're building, what problem you're trying to solve, or what technical help you need.",
    contactLink: "Start a conversation",
  },
  about: {
    eyebrow: "ABOUT",
    title: "Software should make something easier, clearer, or possible.",
    introduction:
      "I'm MrEgyptian, a software engineer and full-stack developer interested in building useful, reliable digital products. My work and learning span web development, Node.js, Python, Linux, automation, networking, and web security.",
    principles: [
      {
        title: "Understand the whole system",
        icon: "web",
        description:
          "I enjoy exploring how an experience connects from its interface through backend services and infrastructure.",
      },
      {
        title: "Build useful things",
        icon: "build",
        description:
          "The goal is practical software that addresses a clear need, with maintainability and reliability in mind.",
      },
      {
        title: "Keep learning",
        icon: "learn",
        description:
          "My interests continue to grow across web development, automation, Linux, networking, and security.",
      },
    ],
    brandEyebrow: "THE BRAND LINE",
    brandLine: "Building. Automating. Engineering.",
    focusEyebrow: "CURRENT FOCUS",
    focusTitle: "Connecting the layers of a product.",
    focusDescription:
      "I'm focused on bringing together user-facing web experiences, backend functionality, and practical automation while continuing to develop my understanding of Linux and networking.",
  },
  projects: {
    eyebrow: "PROJECTS",
    title: "Work worth sharing.",
    introduction:
      "These sample concepts show the kinds of bot and AI projects I can build. They're illustrative placeholders, not completed client work or published case studies.",
    projects: [
      {
        name: "Telegram AI assistant",
        description:
          "Concept preview for a Telegram assistant with useful commands, AI-backed Q&A, and handoff to a human when needed.",
        image: "/images/projects/telegram-assistant-concept.svg",
        imageAlt: "Illustrative chat interface for a Telegram AI assistant concept",
        technologies: ["Telegram", "Bot API", "AI integration"],
      },
      {
        name: "WhatsApp support flow",
        description:
          "Concept preview for an approved WhatsApp Business conversation flow that answers common questions and routes complex requests to a person.",
        image: "/images/projects/whatsapp-support-concept.svg",
        imageAlt: "Illustrative conversation interface for a WhatsApp support concept",
        technologies: ["WhatsApp Business", "Webhooks", "AI-assisted replies"],
      },
      {
        name: "Discord community helper",
        description:
          "Concept preview for a Discord bot that supports onboarding, community utilities, and opt-in AI-assisted answers.",
        image: "/images/projects/discord-community-concept.svg",
        imageAlt: "Illustrative server interface for a Discord community bot concept",
        technologies: ["Discord", "Node.js", "AI integration"],
      },
    ],
    footnote:
      "The images and descriptions above are replaceable mockups. They do not represent completed deployments, clients, or measured results.",
    contactAction: "Discuss a project",
    githubAction: "Visit GitHub",
  },
  services: {
    eyebrow: "SERVICES",
    title: "Practical help for real technical needs.",
    introduction:
      "From a focused website to messaging bots, AI features, or workflow automation, each engagement starts with understanding the problem and agreeing on a clear scope.",
    services: [
      {
        number: "01",
        title: "Web development",
        icon: "web",
        description:
          "Responsive websites and web applications with clear interfaces and maintainable foundations.",
      },
      {
        number: "02",
        title: "Full-stack development",
        icon: "backend",
        description:
          "Frontend experiences connected to backend functionality, APIs, and integrations.",
      },
      {
        number: "03",
        title: "Node.js & Python",
        icon: "systems",
        description:
          "Backend services, practical scripts, and tools for solving specific technical problems.",
      },
      {
        number: "04",
        title: "Telegram bot development",
        icon: "telegram",
        description:
          "Custom Telegram bots for commands, notifications, support flows, and integrations with your existing services.",
      },
      {
        number: "05",
        title: "WhatsApp Business bots",
        icon: "whatsapp",
        description:
          "Approved WhatsApp Business Platform integrations for customer support, notifications, and structured conversations.",
      },
      {
        number: "06",
        title: "Discord bot development",
        icon: "automation",
        description:
          "Discord bots for community utilities, onboarding, role workflows, and server integrations.",
      },
      {
        number: "07",
        title: "AI features & integrations",
        icon: "learn",
        description:
          "Add scoped AI capabilities to apps and bots, such as Q&A, summarization, and task assistance, with provider and data handling agreed in advance.",
      },
      {
        number: "08",
        title: "AI-assisted coding workflows",
        icon: "build",
        description:
          "Human-reviewed development support using AI-assisted tools for implementation, testing, documentation, and repetitive coding tasks.",
      },
      {
        number: "09",
        title: "Automation & integrations",
        icon: "automation",
        description:
          "Workflow automation and connections between the tools and services you already use.",
      },
      {
        number: "10",
        title: "Linux & technical support",
        icon: "build",
        description:
          "Help with Linux, servers, and troubleshooting, scoped to the task and environment.",
      },
      {
        number: "11",
        title: "Web security assessment",
        icon: "security",
        description:
          "Security-focused review and testing only with explicit authorization and an agreed scope.",
      },
    ],
    calloutTitle: "Let's define the scope.",
    calloutDescription:
      "Share a short description of the problem, the platforms involved, your goals, and any constraints.",
    calloutAction: "Get in touch",
  },
  skills: {
    eyebrow: "TECHNICAL FOCUS",
    title: "A broad view of building software.",
    introduction:
      "My interests connect product interfaces with backend systems, automation, and the infrastructure underneath. These are focus areas, not percentage-based proficiency ratings. Public examples will be linked as project write-ups become available.",
  },
  blog: {
    eyebrow: "BLOG",
    title: "Notes from building and learning.",
    introduction:
      "Articles will appear here when they're based on real work and are ready to share.",
    emptyEyebrow: "NO ARTICLES PUBLISHED",
    emptyTitle: "The first article is still in progress.",
    emptyDescription:
      "Until there's something useful to publish, you can explore the existing technical focus areas.",
    linkLabel: "Explore skills",
  },
  contact: {
    eyebrow: "CONTACT",
    title: "Have a project in mind?",
    introduction:
      "Tell me what you're building, what problem you're trying to solve, or what technical help you need. Share a few details and I'll get back to you.",
    contacts: [
      {
        label: "Email",
        icon: "email",
        value: "me@mregyptian.com",
        href: "mailto:me@mregyptian.com",
        note: "For project details and general enquiries",
      },
      {
        label: "Telegram",
        icon: "telegram",
        value: "@mrahmed",
        href: "https://t.me/mrahmed",
        note: "A direct way to say hello",
      },
      {
        label: "WhatsApp",
        icon: "whatsapp",
        value: "wa.me/toolcoder",
        href: "https://wa.me/toolcoder",
        note: "Send me a message",
      },
      {
        label: "GitHub",
        icon: "github",
        value: "github.com/mregyptian",
        href: "https://github.com/mregyptian",
        note: "Code and public work",
      },
    ],
    securityNote:
      "For security-related work, all testing must be explicitly authorized and agreed in scope before it begins.",
  },
  privacy: {
    eyebrow: "PRIVACY",
    title: "Privacy information",
    paragraphs: [
      "The public portfolio does not require an account. When an administrator signs in, the site records the account name, login time, user-agent, and—when supplied by the trusted hosting proxy—the IP address. This information is used to secure and operate the admin workspace.",
      "Admin sessions use an HttpOnly, SameSite cookie containing a random token. The database stores only its SHA-256 digest; sessions expire after seven days and can be revoked by signing out.",
      "Login records, IP history, failed sign-in attempts, and the most recent user-agent are retained until the daily cleanup task removes records older than 30 days. The task also clears older user-agent data. The hosting provider may separately retain infrastructure logs under its own policies.",
      ...privacyRequiredDisclosures,
    ],
  },
};

export const editablePages: {
  key: PageContentKey;
  title: string;
  path: string;
}[] = [
  { key: "home", title: "Home", path: "/" },
  { key: "about", title: "About", path: "/about" },
  { key: "projects", title: "Projects", path: "/projects" },
  { key: "services", title: "Services", path: "/services" },
  { key: "skills", title: "Skills", path: "/skills" },
  { key: "blog", title: "Blog", path: "/blog" },
  { key: "contact", title: "Contact", path: "/contact" },
  { key: "privacy", title: "Privacy", path: "/privacy" },
];
