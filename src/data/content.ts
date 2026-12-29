import { certifications } from '@/data/certifications'
import { workExperience, organizationalExperience } from '@/data/experience'
import { pageMeta } from '@/data/metadata'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { skillGroups } from '@/data/skills'
import type { EducationItem, SiteContent } from '@/types'

export const education: EducationItem[] = [
  {
    period: '2023 — Sekarang',
    degree: 'D3 Teknik Informatika',
    institution: 'Politeknik Negeri Semarang',
    location: 'Semarang, Indonesia',
  },
  {
    period: '2020 — 2023',
    degree: 'MIPA',
    institution: 'SMA Negeri 1 Sampang',
    location: 'Sampang, Cilacap',
  },
]

export const defaultContent: SiteContent = {
  profile,
  pageMeta: {
    ...pageMeta,
    '/wikaprivat': {
      title: 'Admin — Wika Dwi Aprilia',
      description: 'Halaman pengelola konten portofolio.',
    },
  },
  education,
  projects,
  skillGroups,
  certifications,
  workExperience,
  organizationalExperience,
}

function normalizeEducation(value: unknown): EducationItem[] {
  if (!Array.isArray(value)) return defaultContent.education
  return value.map((item) => {
    const raw = item as Partial<EducationItem> & { program?: string }
    return {
      period: raw.period ?? '',
      degree: raw.degree ?? raw.program ?? '',
      institution: raw.institution ?? '',
      location: raw.location ?? '',
    }
  })
}

export function normalizeContent(remote: Partial<SiteContent> | null | undefined): SiteContent {
  if (!remote) return defaultContent
  return {
    profile: { ...defaultContent.profile, ...remote.profile },
    pageMeta: { ...defaultContent.pageMeta, ...remote.pageMeta },
    education: normalizeEducation(remote.education),
    projects: Array.isArray(remote.projects) ? remote.projects : defaultContent.projects,
    skillGroups: Array.isArray(remote.skillGroups) ? remote.skillGroups : defaultContent.skillGroups,
    certifications: Array.isArray(remote.certifications) ? remote.certifications : defaultContent.certifications,
    workExperience: Array.isArray(remote.workExperience) ? remote.workExperience : defaultContent.workExperience,
    organizationalExperience: Array.isArray(remote.organizationalExperience) ? remote.organizationalExperience : defaultContent.organizationalExperience,
  }
}
