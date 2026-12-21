import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { useSiteContent } from '@/context/useSiteContent'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { Admin } from '@/pages/Admin'
import { About } from '@/pages/About'
import { Contact } from '@/pages/Contact'
import { Experience } from '@/pages/Experience'
import { Home } from '@/pages/Home'
import { NotFound } from '@/pages/NotFound'
import { ProjectDetail } from '@/pages/ProjectDetail'
import { Projects } from '@/pages/Projects'
import { Skills } from '@/pages/Skills'

function ProjectRoute() {
  const { id } = useParams()
  const { content } = useSiteContent()
  const project = content.projects.find(item => item.id === id)
  if (!project) return <NotFound />
  return <ProjectDetail project={project} />
}

export default function App() {
  const { pathname } = useLocation()
  const { content } = useSiteContent()
  const mainRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)

  const project = useMemo(() => {
    const match = pathname.match(/^\/projects\/([^/]+)$/)
    return match ? content.projects.find(item => item.id === decodeURIComponent(match[1])) : undefined
  }, [content.projects, pathname])

  const meta = useMemo(() => {
    if (project) {
      return {
        title: `${project.name} — ${content.profile.name}`,
        description: project.description,
      }
    }
    return content.pageMeta[pathname] ?? content.pageMeta['*']
  }, [content.pageMeta, content.profile.name, pathname, project])

  useEffect(() => {
    document.title = meta.title
    const url = `${window.location.origin}${pathname}`
    const selectors: Array<[string, string]> = [
      ['meta[name="description"]', meta.description],
      ['meta[property="og:title"]', meta.title],
      ['meta[property="og:description"]', meta.description],
      ['meta[property="og:url"]', url],
      ['meta[name="twitter:title"]', meta.title],
      ['meta[name="twitter:description"]', meta.description],
      ['link[rel="canonical"]', url],
    ]
    for (const [selector, content] of selectors) {
      const element = document.querySelector(selector)
      if (!element) continue
      if (element.tagName.toLowerCase() === 'link') {
        element.setAttribute('href', content)
      } else {
        element.setAttribute('content', content)
      }
    }
  }, [meta, pathname])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      const ratio = max > 0 ? doc.scrollTop / max : 0
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [pathname])

  useLayoutEffect(() => {
    const root = mainRef.current
    if (!root) return
    const all = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!all.length) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      all.forEach((target) => target.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    const observe = (node: Element) => {
      if (node.matches('[data-reveal]')) observer.observe(node)
      node.querySelectorAll('[data-reveal]').forEach((child) => observer.observe(child))
    }
    all.forEach((target) => observer.observe(target))
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) observe(node)
        })
      })
    })
    mutations.observe(root, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [pathname])

  return (
    <div className="app">
      <a className="skip-link" href="#main">Lewati ke konten</a>
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectRoute />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/wikaprivat" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
