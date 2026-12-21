import type { jsPDF } from 'jspdf'
import type { SiteContent } from '@/types'

const MARGIN = 18
const PAGE_BOTTOM = 272

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'portofolio'
}

function write(doc: jsPDF, value: string, x: number, y: number, width: number, size = 10.5, bold = false) {
  if (!value) return y
  doc.setFont('helvetica', bold ? 'bold' : 'normal')
  doc.setFontSize(size)
  const lines = doc.splitTextToSize(value, width) as string[]
  let current = y
  for (const line of lines) {
    if (current > PAGE_BOTTOM) {
      doc.addPage()
      current = 20
    }
    doc.text(line, x, current)
    current += size * 0.45
  }
  return current
}

function heading(doc: jsPDF, value: string, y: number, width: number) {
  let current = y
  if (current > 235) {
    doc.addPage()
    current = 20
  }
  doc.setDrawColor(203, 213, 225)
  doc.line(MARGIN, current, MARGIN + width, current)
  current += 8
  doc.setTextColor(15, 23, 42)
  return write(doc, value.toUpperCase(), MARGIN, current, width, 12, true) + 3
}

export async function downloadPortfolioPdf(content: SiteContent) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const width = doc.internal.pageSize.getWidth() - MARGIN * 2
  const { profile, education, projects, skillGroups, certifications, workExperience, organizationalExperience } = content

  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 62, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(24)
  doc.text(profile.name, MARGIN, 30)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(12)
  doc.text(profile.role, MARGIN, 42)
  doc.text(profile.tagline, MARGIN, 51)

  doc.setTextColor(15, 23, 42)
  let y = 74

  y = heading(doc, 'Profil', y, width)
  y = write(doc, `Email: ${profile.email}`, MARGIN, y, width)
  y = write(doc, `Asal: ${profile.origin}`, MARGIN, y, width)
  y = write(doc, `Kuliah: ${profile.studyLocation}`, MARGIN, y, width)
  y = write(doc, `GitHub: ${profile.github}`, MARGIN, y, width)
  y = write(doc, `LinkedIn: ${profile.linkedin}`, MARGIN, y, width)
  y += 5

  y = heading(doc, 'Pendidikan', y, width)
  for (const item of education) {
    y = write(doc, `${item.degree} - ${item.institution}`, MARGIN, y, width, 10.5, true)
    y = write(doc, `${item.period} | ${item.location}`, MARGIN, y, width, 9.5) + 3
  }

  y = heading(doc, 'Proyek', y, width)
  for (const project of projects) {
    y = write(doc, project.name, MARGIN, y, width, 11, true)
    y = write(doc, project.subtitle, MARGIN, y, width, 9.5)
    y = write(doc, project.description, MARGIN, y, width)
    y = write(doc, `Teknologi: ${project.technologies.join(', ')}`, MARGIN, y, width, 9.5) + 4
  }

  y = heading(doc, 'Keahlian', y, width)
  for (const group of skillGroups) {
    y = write(doc, `${group.title}: ${group.items.join(', ')}`, MARGIN, y, width) + 2
  }

  if (certifications.length > 0) {
    y = heading(doc, 'Sertifikasi', y, width)
    for (const item of certifications) {
      y = write(doc, `${item.title} - ${item.issuer}`, MARGIN, y, width, 10.5, true)
      y = write(doc, `${item.year}${item.url ? ` | ${item.url}` : ''}`, MARGIN, y, width, 9.5) + 3
    }
  }

  y = heading(doc, 'Pengalaman', y, width)
  for (const item of [...workExperience, ...organizationalExperience]) {
    y = write(doc, `${item.role} - ${item.org}`, MARGIN, y, width, 10.5, true)
    y = write(doc, item.period, MARGIN, y, width, 9.5)
    y = write(doc, item.text, MARGIN, y, width) + 3
  }

  y = heading(doc, 'Kontak', y, width)
  y = write(doc, `Email: ${profile.email}`, MARGIN, y, width)
  y = write(doc, `Instagram: ${profile.instagramHandle}`, MARGIN, y, width)

  doc.save(`${slugify(profile.name)}-portofolio.pdf`)
}
