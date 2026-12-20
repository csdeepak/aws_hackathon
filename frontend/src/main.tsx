import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/source-sans-3'
import '@fontsource-variable/manrope'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/lora'
import '@fontsource/atkinson-hyperlegible'
import '@fontsource-variable/literata'
import '@fontsource-variable/inter'
import '@fontsource/dm-serif-display'
import '@fontsource-variable/alegreya'
import '@fontsource-variable/figtree'
import '@fontsource-variable/playfair-display'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/noto-sans-telugu/400.css'
import '@fontsource/noto-sans-telugu/600.css'
import './index.css'
import App from './App.tsx'
import { injectPaletteStyles } from './lib/theme'

injectPaletteStyles()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
