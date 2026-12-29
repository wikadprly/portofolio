export const ICON_NAMES = [
  'arrow',
  'arrowDown',
  'briefcase',
  'calendar',
  'check',
  'chevron',
  'code',
  'external',
  'github',
  'graduation',
  'instagram',
  'layers',
  'linkedin',
  'location',
  'mail',
  'menu',
  'spark',
  'target',
  'x',
] as const

export type IconName = (typeof ICON_NAMES)[number]

export const PROJECT_TONES = ['blue', 'navy', 'sage', 'steel', 'sand', 'powder'] as const

export type ProjectTone = (typeof PROJECT_TONES)[number]

export type ProjectScreenshot = {
  src: string
  alt: string
}

export type ProjectLink = {
  label: string
  href: string
}

export type Project = {
  id: string
  name: string
  subtitle: string
  description: string
  technologies: string[]
  type: string
  category: string
  status: string
  code: string
  tone: ProjectTone
  background: string
  objectives: string[]
  role: string
  implementation: string
  challenges: string
  repositoryUrl?: string
  demoUrl?: string
  links?: ProjectLink[]
  screenshots?: ProjectScreenshot[]
}

export type Certification = {
  title: string
  issuer: string
  year: string
  url?: string
  skills?: string[]
}

export type ExperienceItem = {
  period: string
  role: string
  org: string
  text: string
}

export type SkillGroup = {
  title: string
  icon: IconName
  items: string[]
}

export type EducationItem = {
  period: string
  degree: string
  institution: string
  location: string
}

export type Profile = {
  name: string
  role: string
  tagline: string
  email: string
  origin: string
  studyLocation: string
  cvUrl: string
  github: string
  linkedin: string
  instagram: string
  instagramHandle: string
}

export type MetaEntry = {
  title: string
  description: string
}

export type SiteContent = {
  profile: Profile
  pageMeta: Record<string, MetaEntry>
  education: EducationItem[]
  projects: Project[]
  skillGroups: SkillGroup[]
  certifications: Certification[]
  workExperience: ExperienceItem[]
  organizationalExperience: ExperienceItem[]
}
