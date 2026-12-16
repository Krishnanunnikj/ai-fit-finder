// FILE: main.tsx
// The first file that runs. It loads the fonts and styles, then starts the app.

// ============================================================================
// SECTION 1: FONTS AND STYLES
// ============================================================================
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './tokens.css'
import './styles.css'

// ============================================================================
// SECTION 2: START THE APP
// Puts the app inside the empty "root" box in index.html.
// ============================================================================
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
