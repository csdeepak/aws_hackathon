import { AnimatePresence, motion } from 'motion/react'
import { CircleDot, Loader2, PlugZap, Server, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createClient, resolveServer, serverSource, useApi } from '../lib/api'
import { useFocusTrap } from '../lib/hooks'
import type { Health } from '../lib/api/types'
import { EASE } from '../lib/motion'

export function ConnectionBadge({ onClick }: { onClick: () => void }) {
  const { api } = useApi()
  const live = api.mode === 'live'
  // Configured is not the same as connected: ask /health and show the real result.
  const [reachable, setReachable] = useState<boolean | null>(null)
  useEffect(() => {
    if (!live) return
    let alive = true
    const ctrl = new AbortController()
    const ping = () =>
      api
        .health(ctrl.signal)
        .then((h) => alive && setReachable(h.ok))
        .catch((e: Error) => alive && e.name !== 'AbortError' && setReachable(false))
    void ping()
    const t = setInterval(ping, 60_000)
    return () => {
      alive = false
      ctrl.abort()
      clearInterval(t)
    }
  }, [api, live])
  let host = ''
  if (live) {
    try {
      host = new URL(api.baseUrl, location.href).host
    } catch {
      host = api.baseUrl
    }
  }
  return (
    <button
      onClick={onClick}
      className={`chip !py-1 transition-colors hover:bg-surface-2 ${!live ? 'text-warning' : reachable === false ? 'text-danger' : reachable ? 'text-success' : 'text-ink-muted'}`}
      aria-label={
        !live
          ? 'Demo data, no backend connected. Connect a backend'
          : reachable === false
            ? `Can't reach ${host}. Change backend`
            : `Connected to ${host}. Change backend`
      }
      title={live && reachable === false ? `Can't reach ${host}` : undefined}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full rounded-full bg-current opacity-60" style={{ animation: 'pulse-ring 1.8s var(--ease-enter) infinite' }} />
        <span className="relative inline-flex size-2 rounded-full bg-current" />
      </span>
      <span className="max-w-[9rem] truncate">{live ? host || 'server' : 'Demo data'}</span>
    </button>
  )
}

export function ConnectionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { api, setServer } = useApi()
  const [url, setUrl] = useState('')
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; health?: Health; error?: string } | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  useFocusTrap(open, panel)
  const source = serverSource()

  useEffect(() => {
    if (open) {
      setUrl(api.mode === 'live' ? api.baseUrl || 'same-origin' : (resolveServer() ?? 'http://localhost:3000'))
      setResult(null)
    }
  }, [open, api])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const testCtrl = useRef<AbortController | null>(null)
  const test = async () => {
    testCtrl.current?.abort()
    const ctrl = new AbortController()
    testCtrl.current = ctrl
    const tested = url.trim()
    setTesting(true)
    setResult(null)
    try {
      const health = await createClient(tested || null).health(ctrl.signal)
      if (!ctrl.signal.aborted) setResult({ ok: health.ok, health })
    } catch (e) {
      if (!ctrl.signal.aborted) setResult({ ok: false, error: (e as Error).message })
    } finally {
      if (testCtrl.current === ctrl) setTesting(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="conn-title"
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: 0.38, ease: EASE.enter } }}
            exit={{ y: 12, opacity: 0, transition: { duration: 0.16 } }}
            className="card-surface relative w-full max-w-lg rounded-3xl p-7"
          >
            <button className="absolute right-4 top-4 grid size-10 place-items-center rounded-full hover:bg-surface-2" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
            <div className="mb-1 flex items-center gap-2 text-accent">
              <Server size={18} aria-hidden />
              <span className="eyebrow !text-accent">Backend</span>
            </div>
            <h2 id="conn-title" className="text-3xl">
              Connect the MemReplit server
            </h2>
            <p className="mt-2 text-ink-muted">
              The team’s Express server (it talks to S3, Transcribe, Bedrock and Lambda). Use <code className="font-mono">same-origin</code> when this dev server proxies it, or its address, e.g. <code className="font-mono">http://localhost:3000</code> (needs CORS). Until one is connected, the app shows clearly-labelled demo data.
            </p>
            <label className="mt-6 block text-sm font-semibold" htmlFor="api-url">
              Base URL
            </label>
            <input
              id="api-url"
              value={url}
              onChange={(e) => {
                // A result belongs to the URL it tested: editing the URL clears it.
                setUrl(e.target.value)
                testCtrl.current?.abort()
                setTesting(false)
                setResult(null)
              }}
              data-autofocus
              placeholder="http://localhost:3000"
              className="mt-2 w-full rounded-2xl border border-line-strong bg-surface-2/60 px-4 py-3 font-mono text-sm outline-none focus:border-accent"
              spellCheck={false}
              autoComplete="off"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn btn-ghost" onClick={test} disabled={testing || !url.trim()}>
                {testing ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <PlugZap size={16} aria-hidden />} Test /health
              </button>
              <button
                className="btn btn-primary"
                disabled={!url.trim()}
                onClick={() => {
                  setServer(url.trim())
                  onClose()
                }}
              >
                Use this backend
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setServer('demo')
                  onClose()
                }}
              >
                Use demo data
              </button>
            </div>
            <div aria-live="polite">
              {result && (
                <div className={`mt-5 rounded-2xl border p-4 text-sm ${result.ok ? 'border-success/40 bg-success/5' : 'border-danger/40 bg-danger/5'}`}>
                  {result.error && <p className="text-danger">{result.error}</p>}
                  {result.health && (
                    <>
                      <p className="font-semibold">
                        {result.health.ok ? 'Connected' : 'Reachable, but not healthy'}
                        {result.health.region ? ` · ${result.health.region}` : ''}
                      </p>
                      <ul className="mt-2 grid grid-cols-2 gap-1.5">
                        {result.health.services.map((s) => (
                          <li key={s.name} className="flex items-center gap-1.5">
                            <CircleDot
                              size={12}
                              aria-hidden
                              className={s.status === 'ok' ? 'text-success' : s.status === 'down' ? 'text-danger' : 'text-warning'}
                            />
                            <span>{s.name}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>
            <p className="mt-5 text-xs text-ink-muted">
              Now using:{' '}
              <strong className="text-ink">
                {source === 'saved'
                  ? 'a URL saved in this browser'
                  : source === 'build'
                    ? 'the build’s VITE_API_BASE_URL'
                    : source === 'demo-forced'
                      ? 'demo data (chosen in this browser)'
                      : 'demo data (no backend configured)'}
              </strong>
              .{' '}
              {(source === 'saved' || source === 'demo-forced') && (
                <button
                  className="font-semibold text-accent underline-offset-2 hover:underline"
                  onClick={() => {
                    setServer(null)
                    onClose()
                  }}
                >
                  Reset to build default
                </button>
              )}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
