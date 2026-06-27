export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectHighlight {
  title: string;
  desc: string;
  image: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  gallery: string[];
  specs: ProjectSpec[];
  description: string[];
  quote?: string;
  highlights: ProjectHighlight[];
  sizeCategory?: "Extra Large" | "Large" | "Medium" | "Small";
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  portrait: string;
  bio: string;
  quote?: string;
}

export interface StudioPhilosophy {
  title: string;
  content: string;
}
