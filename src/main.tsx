// The first file that runs. It loads the fonts and styles, then starts the app.

// Fonts and styles first.
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './tokens.css'
import './styles.css'

// Now put the app on the page. The empty "root" box is in index.html.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
