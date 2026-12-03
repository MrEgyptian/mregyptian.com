import type { SiteIconName } from "../components/site-icon";

const skillIcons = ["web", "backend", "automation", "systems", "security"] as const satisfies readonly SiteIconName[];

export type SkillIconName = (typeof skillIcons)[number];

export type SkillArea = {
  title: string;
  icon: SkillIconName;
  label: string;
  items: string[];
};

export const skillAreas: SkillArea[] = [
  {
    title: "Web development",
    icon: "web",
    label: "INTERFACES & PRODUCTS",
    items: ["Full-stack web development", "Frontend experiences", "Responsive design"],
  },
  {
    title: "Backend systems",
    icon: "backend",
    label: "SERVICES & INTEGRATION",
    items: ["Node.js", "Backend functionality", "APIs and integrations"],
  },
  {
    title: "Python & automation",
    icon: "automation",
    label: "TOOLS & WORKFLOWS",
    items: ["Python", "Scripting", "Workflow automation"],
  },
  {
    title: "Systems & infrastructure",
    icon: "systems",
    label: "FOUNDATIONS",
    items: ["Linux", "Servers", "Networking"],
  },
  {
    title: "Security-minded development",
    icon: "security",
    label: "RESPONSIBLE PRACTICE",
    items: ["Web security fundamentals", "Authorized testing only"],
  },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isSkillIcon(value: unknown): value is SkillIconName {
  return typeof value === "string" && (skillIcons as readonly string[]).includes(value);
}

export function parseSkillAreas(value: unknown): SkillArea[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) {
    throw new Error("Skill content must contain between 1 and 20 areas.");
  }

  const titles = new Set<string>();
  return value.map((entry) => {
    const items = isRecord(entry) ? entry.items : null;
    if (
      !isRecord(entry) ||
      typeof entry.title !== "string" ||
      typeof entry.label !== "string" ||
      !isSkillIcon(entry.icon) ||
      !Array.isArray(items) ||
      items.length > 50 ||
      !items.every(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0 && item.length <= 120,
      )
    ) {
      throw new Error("Skill content contains an invalid area.");
    }

    const title = entry.title.trim();
    const label = entry.label.trim();
    if (!title || title.length > 100 || !label || label.length > 100 || titles.has(title.toLowerCase())) {
      throw new Error("Area titles must be unique; titles and labels must be 1 to 100 characters.");
    }
    titles.add(title.toLowerCase());
    const uniqueItems = new Set<string>();
    for (const item of items) {
      const normalizedItem = item.trim().toLowerCase();
      if (uniqueItems.has(normalizedItem)) {
        throw new Error(`Skill area "${title}" contains duplicate entries.`);
      }
      uniqueItems.add(normalizedItem);
    }

    return {
      title,
      icon: entry.icon,
      label,
      items: items.map((item) => item.trim()),
    };
  });
}
