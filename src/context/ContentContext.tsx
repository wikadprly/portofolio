import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { ContentContext } from '@/context/siteContentContext'
import { getContentSnapshot, loadContent, refreshContent, subscribeContent } from '@/context/contentStore'

export function ContentProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeContent, getContentSnapshot, getContentSnapshot)
  const value = useMemo(() => ({ ...snapshot, refresh: refreshContent }), [snapshot])

  useEffect(() => {
    void loadContent()
  }, [])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
