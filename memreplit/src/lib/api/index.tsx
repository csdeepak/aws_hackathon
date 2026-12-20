import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { ServerApiClient, type ApiClient } from './client'
import { DemoApiClient } from './demo'

const KEY = 'memreplit.server'

/**
 * Which backend: a URL saved from the Connect dialog ("demo" forces demo), else VITE_API_BASE_URL,
 * else "same-origin" when the dev server proxies /api (VITE_API_PROXY), else labelled demo data.
 */
export function resolveServer(): string | null {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    /* ignore */
  }
  if (saved === 'demo') return null
  if (saved) return saved
  const env = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim()
  if (env) return env
  return import.meta.env.VITE_SAME_ORIGIN_API === '1' ? 'same-origin' : null
}

export function serverSource(): 'saved' | 'demo-forced' | 'build' | 'none' {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    /* ignore */
  }
  if (saved === 'demo') return 'demo-forced'
  if (saved) return 'saved'
  return (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || import.meta.env.VITE_SAME_ORIGIN_API === '1' ? 'build' : 'none'
}

export function createClient(server: string | null): ApiClient {
  return server ? new ServerApiClient(server) : new DemoApiClient()
}

interface ApiValue {
  api: ApiClient
  setServer: (url: string | null) => void
}

const Ctx = createContext<ApiValue | null>(null)

export function ApiProvider({ children }: { children: ReactNode }) {
  const [api, setApi] = useState<ApiClient>(() => createClient(resolveServer()))
  const setServer = useCallback((url: string | null) => {
    try {
      if (url === null) localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, url)
    } catch {
      /* ignore */
    }
    setApi(createClient(resolveServer()))
  }, [])
  const value = useMemo(() => ({ api, setServer }), [api, setServer])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApi() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApi must be used inside ApiProvider')
  return c
}
