/**
 * Content model for the whole portfolio.
 * Every piece of text on the site comes from `portfolio.ts`, which follows these types.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  role: string;
  location: string;
  /** Short line shown next to the pulsing availability dot. Leave empty to hide it. */
  availability: string;
  headline: [string, string];
  supporting: string;
  summary: string;
  email: string;
  linkedin: string;
  /** Full GitHub profile URL. Leave empty to hide the GitHub link. */
  github: string;
  /** Absolute URL of the live site, used for SEO tags. Optional. */
  siteUrl?: string;
}

export interface Domain {
  title: string;
  detail: string;
}

export interface ArchitectureLayer {
  label: string;
  items: string[];
}

export interface Project {
  /** Unique, URL-safe id. */
  id: string;
  name: string;
  /** One-line category, e.g. "AI-Powered Education". */
  category: string;
  /** Who the platform was for, written exactly as you are allowed to say it. */
  context: string;
  /** Your role on the project. */
  role: string;
  /** Accent color for this project's visual identity (any CSS color). */
  accent: string;
  /** What the product does. */
  summary: string;
  /** The business problem it solves. */
  problem: string;
  /** Your engineering contribution, one point per line. */
  contribution: string[];
  /** Architecture and technical challenges, one point per line. */
  challenges: string[];
  stack: string[];
  /** Layers drawn in the interactive architecture diagram, top to bottom. */
  architecture: ArchitectureLayer[];
  /** Verified outcomes only. Leave empty when nothing is verified. */
  impact: string[];
  /**
   * Optional screenshots (paths under /public, e.g. "projects/ai-marker-1.webp").
   * When empty, an abstract interface mockup is drawn instead.
   */
  images: string[];
  /** Optional public links (live site, case study, repo). */
  links: Link[];
  /** Set to false to hide a project without deleting it. */
  visible?: boolean;
}

export interface Collaboration {
  name: string;
  sector: string;
  /** Plain description of the real relationship. */
  relationship: string;
  /** Projects on this site that belong to this organization (project ids). */
  projectIds: string[];
  /**
   * Optional logo path under /public. Only add a logo when you are authorised to use it.
   * When empty, the organization name is shown as text.
   */
  logo: string;
  /** Official Arabic name, shown with the English one when no logo is set. */
  nameAr?: string;
  /** Official public website. The tile links out only when this is set. */
  url?: string;
  /** Optional photo under /public (the organization's building or a public event), used only when permitted. */
  photo?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  color: string;
  skills: string[];
}

export interface ProcessStep {
  title: string;
  verb: string;
  detail: string;
  outputs: string[];
}

export interface ExperienceItem {
  company: string;
  title: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  projectIds?: string[];
}

export interface EducationItem {
  school: string;
  detail: string;
  year: string;
}

export interface PortfolioContent {
  profile: Profile;
  domains: Domain[];
  projects: Project[];
  collaborations: {
    intro: string;
    disclaimer: string;
    /** Text in the center of the orbit. */
    hub: { label: string; name: string };
    items: Collaboration[];
  };
  /** Saudi Arabia band shown after the projects. */
  saudi: {
    count: string;
    title: string;
    lead: string;
    /** Path under /public to the national emblem, used with permission. Empty hides it. */
    emblem: string;
  };
  skills: SkillGroup[];
  process: ProcessStep[];
  experience: ExperienceItem[];
  education: EducationItem[];
  languages: string[];
}
