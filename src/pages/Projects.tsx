import { useMemo, useState } from 'react'
import { useSiteContent } from '@/context/useSiteContent'
import { PageHeader } from '@/components/PageHeader'
import { ProjectCard } from '@/components/ProjectCard'

const ALL = 'Semua Proyek'

export function Projects() {
  const { content } = useSiteContent()
  const { projects } = content
  const filters = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map(project => project.category)))],
    [projects],
  )
  const [requestedFilter, setRequestedFilter] = useState<string>(ALL)
  const filter = filters.includes(requestedFilter) ? requestedFilter : ALL
  const shown = filter === ALL ? projects : projects.filter(project => project.category === filter)

  return (
    <>
      <PageHeader eyebrow="Proyek" title="Beberapa proyek yang pernah saya kerjakan." text="Kumpulan proyek dari kegiatan akademik, pengembangan mandiri, dan kolaborasi bersama tim." />
      <section className="container projects-section">
        <div className="filters" role="group" aria-label="Filter proyek">
          {filters.map(item => <button key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setRequestedFilter(item)}>{item}</button>)}
        </div>
        <div className="projects-grid">{shown.map(project => <ProjectCard key={project.id} project={project} />)}</div>
      </section>
    </>
  )
}
