// FILE: ThemeButton.tsx
// The sun and moon button. It switches between light and dark colours.

import { useState } from 'react'

// ============================================================================
// SECTION 1: THE ICONS
// The moon means "go dark". The sun means "go light".
// ============================================================================
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z'
const SUN = 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800'

// ============================================================================
// SECTION 2: THE BUTTON
// index.html picks the first theme, before the page is drawn.
// ============================================================================
export function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const next = theme === 'dark' ? 'light' : 'dark'

  function change() {
    document.documentElement.dataset.theme = next
    setTheme(next)
    // Why try: some browsers block storage. The button must still work there.
    try {
      localStorage.setItem('theme', next)
    } catch {
      // The choice is simply forgotten when the page closes.
    }
  }

  return (
    <button className="theme" data-action="change-theme" onClick={change} aria-label={`Use ${next} colours`}>
      <svg
        key={next} className="swap" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      >
        <path d={next === 'dark' ? MOON : SUN} />
      </svg>
    </button>
  )
}
