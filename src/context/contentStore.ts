import { getSiteContent } from '@/api/admin'
import { defaultContent, normalizeContent } from '@/data/content'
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
    update({ content: normalizeContent(remote), error: null })
  } catch (cause) {
    update({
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
