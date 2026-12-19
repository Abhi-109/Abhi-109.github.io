import { Moon, Sun } from 'lucide-react'
import type { RoomTheme } from '../hooks/useRoomTheme'

interface ThemeToggleProps {
  theme: RoomTheme
  onToggle: () => void
}

/**
 * Small pill switch beside the hero buttons. It shares the room theme state with
 * the pull cord, so changing either one updates both.
 */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark'
  const nextAction = isDark ? 'Switch to light' : 'Switch to dark'

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark room"
      title={nextAction}
      onClick={onToggle}
    >
      <Sun className="theme-toggle__icon" size={14} strokeWidth={1.9} aria-hidden="true" />
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__thumb" />
      </span>
      <Moon className="theme-toggle__icon" size={14} strokeWidth={1.9} aria-hidden="true" />
    </button>
  )
}
