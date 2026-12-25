import raw from "./content.json";
export type Link = { label: string; url: string; detail?: string };
export type Media = {
  type: "image" | "video";
  src: string;
  alt: string;
  caption?: string;
  poster?: string;
  width?: number;
  height?: number;
  captions?: string;
};
export type Project = {
  id: string;
  name: string;
  category: string;
  status: string;
  kind: string;
  summary: string;
  detail: string;
  stack: string[];
  illustration?: string;
  links: Link[];
  media: Media[];
};
export type Content = Omit<typeof raw, "projects" | "contacts" | "resume"> & {
  projects: Project[];
  contacts: Link[];
  resume: Link | null;
};
export const content: Content = raw as Content;

export { safeUrl } from "./safe-url.mjs";
