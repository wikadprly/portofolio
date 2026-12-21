import { getSiteContent } from '@/api/admin'
import { defaultContent } from '@/data/content'
import type { SiteContent } from '@/types'

type ContentState = {
  content: SiteContent
  loading: boolean
  error: string | null
}

let state: ContentState = {
  content: defaultContent,
  loading: true,
  error: null,
}

const listeners = new Set<() => void>()

function update(next: Partial<ContentState>) {
  state = { ...state, ...next }
  listeners.forEach(listener => listener())
}

function mergeContent(remote: Partial<SiteContent> | null): SiteContent {
  if (!remote) return defaultContent
  return {
    profile: { ...defaultContent.profile, ...remote.profile },
    pageMeta: { ...defaultContent.pageMeta, ...remote.pageMeta },
    education: Array.isArray(remote.education) ? remote.education : defaultContent.education,
    projects: Array.isArray(remote.projects) ? remote.projects : defaultContent.projects,
    skillGroups: Array.isArray(remote.skillGroups) ? remote.skillGroups : defaultContent.skillGroups,
    certifications: Array.isArray(remote.certifications) ? remote.certifications : defaultContent.certifications,
    workExperience: Array.isArray(remote.workExperience) ? remote.workExperience : defaultContent.workExperience,
    organizationalExperience: Array.isArray(remote.organizationalExperience) ? remote.organizationalExperience : defaultContent.organizationalExperience,
  }
}

export function subscribeContent(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getContentSnapshot() {
  return state
}

export async function loadContent() {
  try {
    const remote = await getSiteContent()
    update({ content: mergeContent(remote), error: null })
  } catch (cause) {
    update({
      content: defaultContent,
      error: cause instanceof Error ? cause.message : 'Gagal memuat konten.',
    })
  } finally {
    update({ loading: false })
  }
}

export async function refreshContent() {
  update({ loading: true })
  await loadContent()
}

void loadContent()
