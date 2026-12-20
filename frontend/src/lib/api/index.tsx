import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { HttpApiClient, type ApiClient } from './client'
import { DemoApiClient } from './demo'

const OVERRIDE_KEY = 'andaaz.apiBaseUrl'

/**
 * Which backend to talk to, in priority order:
 * 1. A URL saved from the in-app Connection panel (localStorage), "demo" forces demo mode.
 * 2. VITE_API_BASE_URL at build time (e.g. the API Gateway invoke URL).
 * 3. Otherwise demo mode, clearly labelled everywhere.
 */
export function resolveBaseUrl(): string | null {
  let override: string | null = null
  try {
    override = localStorage.getItem(OVERRIDE_KEY)
  } catch {
    /* ignore */
  }
  if (override === 'demo') return null
  if (override) return override
  const env = import.meta.env.VITE_API_BASE_URL as string | undefined
  return env && env.trim() ? env.trim() : null
}

/** Where the active backend URL came from, shown in the Connect dialog. */
export function baseUrlSource(): 'saved' | 'demo-forced' | 'build' | 'none' {
  let override: string | null = null
  try {
    override = localStorage.getItem(OVERRIDE_KEY)
  } catch {
    /* ignore */
  }
  if (override === 'demo') return 'demo-forced'
  if (override) return 'saved'
  const env = import.meta.env.VITE_API_BASE_URL as string | undefined
  return env && env.trim() ? 'build' : 'none'
}

export const BUILD_BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').trim() || null

export function createClient(baseUrl: string | null): ApiClient {
  return baseUrl ? new HttpApiClient(baseUrl) : new DemoApiClient()
}

interface ApiValue {
  api: ApiClient
  /** Save a backend URL (or 'demo', or null to fall back to the build default). */
  setBaseUrl: (url: string | null) => void
}

const ApiContext = createContext<ApiValue | null>(null)

export function ApiProvider({ children, client }: { children: ReactNode; client?: ApiClient }) {
  const [api, setApi] = useState<ApiClient>(() => client ?? createClient(resolveBaseUrl()))
  const setBaseUrl = useCallback((url: string | null) => {
    try {
      if (url === null) localStorage.removeItem(OVERRIDE_KEY)
      else localStorage.setItem(OVERRIDE_KEY, url)
    } catch {
      /* ignore */
    }
    setApi(createClient(resolveBaseUrl()))
  }, [])
  const value = useMemo(() => ({ api, setBaseUrl }), [api, setBaseUrl])
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApi() {
  const ctx = useContext(ApiContext)
  if (!ctx) throw new Error('useApi must be used inside ApiProvider')
  return ctx
}
