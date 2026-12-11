import { palette, type Discipline, type Project } from "@/content/site";

export type FilterLabel = "All" | Discipline;

export type FilterOption = {
  label: FilterLabel;
  count: number;
  /** Colour the pill takes while active. */
  activeBg: string;
  activeFg: string;
};

/** Discipline colours: Packaging rust, Wayfinding amber, Identity/Strategy navy, All ink. */
function pillColours(label: FilterLabel): { activeBg: string; activeFg: string } {
  switch (label) {
    case "Packaging Design":
      return { activeBg: palette.rust, activeFg: palette.paper };
    case "Wayfinding":
      return { activeBg: palette.amber, activeFg: palette.ink };
    case "All":
      return { activeBg: palette.ink, activeFg: palette.paper };
    default:
      return { activeBg: palette.navy, activeFg: palette.paper };
  }
}

/** "All" first, then every tag ordered by how many projects use it (ties keep first-seen order). */
export function buildFilters(projects: readonly Project[]): FilterOption[] {
  const counts = new Map<Discipline, number>();
  for (const p of projects) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);

  const tags = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  return [
    { label: "All", count: projects.length, ...pillColours("All") },
    ...tags.map((t) => ({ label: t, count: counts.get(t)!, ...pillColours(t) })),
  ];
}

export function filterProjects(projects: readonly Project[], filter: FilterLabel): readonly Project[] {
  return filter === "All" ? projects : projects.filter((p) => p.tags.includes(filter));
}

/** Gradient behind a project's media panel, keyed off its primary discipline. */
export function projectGradient(project: Project): string {
  let from: string = palette.navy;
  let to: string = palette.sky;
  if (project.tags.includes("Packaging Design")) {
    from = palette.rust;
    to = "#a83411";
  } else if (project.tags.includes("Wayfinding")) {
    from = "#7a5214";
    to = palette.amber;
  }
  return `linear-gradient(150deg, ${from} 0%, ${to} 100%)`;
}

export const isVideo = (src: string) => /\.(mp4|webm|mov|ogg)(\?|$)/i.test(src);
