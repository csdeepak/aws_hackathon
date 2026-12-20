/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  /** "1" when the dev server proxies /api and /health to the team's Express server. */
  readonly VITE_SAME_ORIGIN_API?: string
  readonly VITE_MEDIA_DISCLOSURE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
