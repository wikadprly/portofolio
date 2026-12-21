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
