import { createContext } from 'react'
import { defaultContent } from '@/data/content'
import type { SiteContent } from '@/types'

export type ContentContextValue = {
  content: SiteContent
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export const ContentContext = createContext<ContentContextValue>({
  content: defaultContent,
  loading: false,
  error: null,
  refresh: () => Promise.resolve(),
})
