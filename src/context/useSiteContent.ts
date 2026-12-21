import { useContext } from 'react'
import { ContentContext } from '@/context/siteContentContext'

export function useSiteContent() {
  return useContext(ContentContext)
}
