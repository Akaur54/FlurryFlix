import { useEffect } from 'react'

export const SITE = 'FurryFlix'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Dog care, training and breed guides`
  }, [title])
}
