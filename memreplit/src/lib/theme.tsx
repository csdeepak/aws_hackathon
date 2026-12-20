import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_PALETTE_ID, PALETTES, getPalette, paletteVars, type Palette } from './palettes'

const STORAGE_KEY = 'memreplit.theme'

/** Build one stylesheet with a [data-theme] block per palette. Runs once, before first render. */
export function injectPaletteStyles() {
  if (typeof document === 'undefined' || document.getElementById('andaaz-palettes')) return
  const css = PALETTES.map((p) => {
    const vars = Object.entries(paletteVars(p))
      .map(([k, v]) => `${k}:${v};`)
      .join('')
    return `:root[data-theme='${p.id}']{${vars}}`
  }).join('\n')
  const el = document.createElement('style')
  el.id = 'andaaz-palettes'
  el.textContent = css
  document.head.appendChild(el)
}

function applyToDocument(p: Palette) {
  const root = document.documentElement
  root.setAttribute('data-theme', p.id)
  root.setAttribute('data-scheme', p.scheme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.bg)
}

interface ThemeValue {
  palette: Palette
  setPalette: (id: string) => void
  palettes: Palette[]
}

const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_PALETTE_ID
    } catch {
      return DEFAULT_PALETTE_ID
    }
  })
  const palette = getPalette(id)

  useEffect(() => {
    applyToDocument(palette)
    try {
      localStorage.setItem(STORAGE_KEY, palette.id)
    } catch {
      /* private mode */
    }
  }, [palette])

  const setPalette = useCallback((next: string) => setId(next), [])
  const value = useMemo(() => ({ palette, setPalette, palettes: PALETTES }), [palette, setPalette])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
