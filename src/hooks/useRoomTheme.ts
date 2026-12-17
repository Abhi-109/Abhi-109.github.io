import { useCallback, useEffect, useState } from 'react'
import { portfolio } from '../config'

export type RoomTheme = 'light' | 'dark'

const { storageKey } = portfolio.pullCord

function readInitialTheme(): RoomTheme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

/**
 * Owns the room's light/dark state. The initial value is applied before paint by
 * the inline script in index.html, so React only mirrors and persists it.
 */
export function useRoomTheme() {
  const [theme, setTheme] = useState<RoomTheme>(readInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.dataset.theme = 'dark'
    } else {
      delete root.dataset.theme
    }
    root.style.colorScheme = theme

    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    themeColor?.setAttribute('content', theme === 'dark' ? '#101313' : '#EAE8E2')

    try {
      window.localStorage.setItem(storageKey, theme)
    } catch {
      // Storage can be unavailable in private browsing; the room still works for this visit.
    }
  }, [storageKey, theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, setTheme, toggleTheme } as const
}
