/**
 * All copy and structured content for the site lives here, so sections stay
 * presentational and content edits never touch component code.
 */

export const site = {
  name: "Nudge Studio",
  email: "hello@nudgestudio.in",
  location: "Mumbai",
  established: 2020,
  heroYear: "2026",
  tagline: "Every brand needs the right nudge",
  description:
    "We are a brand design studio rooted in strategy, not trends. We work with founders and organisations who understand that considered design is a competitive edge.",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/itsnudgestudio/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/nudge-graphic-studio/" },
  ],
} as const;

export type SectionId = "studio" | "work" | "services" | "contact";

/** Desktop navigation (the CTA links to #contact separately). */
export const navLinks: ReadonlyArray<{ id: SectionId; label: string }> = [
  { id: "work", label: "Work" },
  { id: "studio", label: "Studio" },
  { id: "services", label: "Services" },
];

/** Full-screen mobile menu. */
export const mobileNavLinks: ReadonlyArray<{ id: SectionId; label: string }> = [
  ...navLinks,
  { id: "contact", label: "Contact" },
];

/** Order matters: the last section whose top has crossed the trigger line wins. */
export const trackedSections: readonly SectionId[] = ["studio", "work", "services", "contact"];

export const palette = {
  navy: "#1c2585",
  ink: "#272727",
  paper: "#f6f7f8",
  amber: "#ffb140",
  sky: "#4392f1",
  rust: "#6f1a07",
} as const;

/* ───────────── Studio statement ───────────── */

export type Segment = { text: string; color?: string };

/** Each line of the scroll statement; the blue flood pushes them aside one by one. */
export const studioStatement: ReadonlyArray<{ as: "h2" | "p"; segments: Segment[] }> = [
  { as: "h2", segments: [{ text: "Curiosity", color: palette.amber }, { text: " helps us" }] },
  { as: "p", segments: [{ text: "ask better questions" }, { text: ".", color: palette.amber }] },
  { as: "p", segments: [{ text: "Strategy", color: palette.rust }, { text: " defines the" }] },
  {
    as: "p",
    segments: [
      { text: "path forward" },
      { text: ".", color: palette.rust },
      { text: " " },
      { text: "Design", color: palette.navy },
    ],
  },
  { as: "p", segments: [{ text: "transforms those ideas" }] },
  { as: "p", segments: [{ text: "into thoughtful brand" }] },
  { as: "p", segments: [{ text: "systems that endure" }, { text: ".", color: palette.navy }] },
];

export const manifesto = [
  site.description,
  "Our process starts with positioning — because beauty without purpose is decoration. The best brands refuse to be invisible. We make sure yours isn't.",
] as const;

export const studioStats = [
  { value: `Est. ${site.established}`, label: site.location },
  { value: "3", label: "Disciplines" },
  { value: "14", label: "Brands Built" },
] as const;

/* ───────────── Work ───────────── */

export type Discipline = "Brand Identity" | "Brand Strategy" | "Packaging Design" | "Wayfinding";

export type Project = {
  id: string;
  title: string;
  category: string;
  tags: Discipline[];
  year: string;
  headline: string;
  /**
   * Optional image or video shown when the row opens, served from /public.
   * Videos are detected by extension (mp4/webm/mov/ogg).
   */
  media?: string;
};

export const projects: Project[] = [
  { id: "mirchandani-group", title: "Mirchandani Group", category: "Brand Strategy · Identity", tags: ["Brand Identity", "Brand Strategy", "Wayfinding"], year: "2024", headline: "A rebranding built to open new doors — and a new city." },
  { id: "jixsaw", title: "Jixsaw", category: "Brand Identity", tags: ["Brand Identity"], year: "2025", headline: "The missing piece of your marketing team." },
  { id: "kase-grooming", title: "KASE Grooming", category: "Brand Identity · Packaging", tags: ["Brand Identity", "Packaging Design"], year: "2023", headline: "A grooming brand that puts Sikhs first — and stands out on shelf." },
  { id: "s-raheja-realty", title: "S Raheja Realty", category: "Visual Identity", tags: ["Brand Identity"], year: "2024", headline: "Six sites. One unmistakable language." },
  { id: "evaluate", title: "Evaluate", category: "Brand Identity", tags: ["Brand Identity"], year: "2024", headline: "An identity built for a brand growing beyond its origins." },
  { id: "96-tagore", title: "96 Tagore", category: "Wayfinding · Notandas Realty", tags: ["Wayfinding"], year: "2024", headline: "Wayfinding for a luxury address in Santacruz." },
  { id: "fitbodykarma", title: "FitBodyKarma", category: "Brand Identity", tags: ["Brand Identity"], year: "2023", headline: "Brand identity and visual direction for a female-led fitness channel." },
  { id: "casa-pali", title: "Casa Pali", category: "Wayfinding · Notandas Realty", tags: ["Wayfinding"], year: "2024", headline: "A signage system as refined as the building it serves." },
  { id: "learn-guru", title: "Learn Guru", category: "Brand Identity", tags: ["Brand Identity"], year: "2023", headline: "An identity that opens the door to international education." },
  { id: "mirchandani-triton", title: "Mirchandani Triton", category: "Brand Identity · Wayfinding", tags: ["Brand Identity", "Wayfinding"], year: "2024", headline: "Identity and wayfinding for a flagship Mumbai address." },
  { id: "green-acres", title: "Green Acres", category: "Brand Identity · Packaging", tags: ["Brand Identity", "Packaging Design"], year: "2023", headline: "A coffee brand rooted in the hills of Chikmagaluru." },
  { id: "nihal-global", title: "Nihal Global", category: "Brand Identity", tags: ["Brand Identity"], year: "2023", headline: "A global identity for a business thinking beyond borders." },
];

/* ───────────── Services & process ───────────── */

export const services = [
  { name: "Brand Strategy", desc: "Positioning, naming, and messaging that give every design decision a reason to exist." },
  { name: "Brand Identity", desc: "Logotype, colour, and the systems that hold them together — a language your brand can speak anywhere." },
  { name: "Packaging Design", desc: "Structure and surface that earn a second look on the shelf and a place in the cart." },
  { name: "Wayfinding", desc: "Signage and spatial systems that move people through a space without a second thought." },
] as const;

export const processSteps = [
  { name: "Curiosity", desc: "We ask the questions others skip." },
  { name: "Strategy", desc: "We turn questions into a clear direction." },
  { name: "Design", desc: "We shape that direction into a living identity." },
  { name: "Delivery", desc: "We hand over a brand system built to last." },
] as const;
