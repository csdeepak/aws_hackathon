import { AnimatePresence, motion } from 'motion/react'
import { Captions, CaptionsOff, Film, Pause, Play, RefreshCw, RotateCcw, Upload, Volume2, VolumeX } from 'lucide-react'
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Card, Clip, RecipeVideo } from '../lib/api/types'
import { fmtClip, fmtTime } from '../lib/format'

export interface ClipPlayerHandle {
  play: (clip: Clip, cardId?: string) => void
  pause: () => void
}

interface PlayerState {
  activeCardId: string | null
  activeClip: Clip | null
  currentTime: number
  playing: boolean
  /** True only when there is a URL and it hasn't failed to play. */
  hasVideo: boolean
  /** Real duration from the media, once known (0 before). */
  duration: number
}

const ENV_DISCLOSURE = (import.meta.env.VITE_MEDIA_DISCLOSURE as string | undefined) || undefined

/** Play, and turn every rejection into a visible message (except an intentional pause). */
function safePlay(el: HTMLVideoElement, onError: (m: string) => void) {
  el.play().catch((e: Error) => {
    if (e.name === 'AbortError') return
    onError(e.name === 'NotAllowedError' ? 'Tap play to start: the browser blocked autoplay.' : e.message)
  })
}

interface PlayerCtx extends PlayerState {
  playClip: (clip: Clip, cardId?: string) => void
  pause: () => void
}

const Ctx = createContext<PlayerCtx | null>(null)

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePlayer must be used inside PlayerProvider')
  return c
}

/** Holds the player handle and mirrors its state for cards elsewhere on the page. */
export function PlayerProvider({ children }: { children: (ref: React.RefObject<ClipPlayerHandle | null>, onState: (s: PlayerState) => void) => ReactNode }) {
  const ref = useRef<ClipPlayerHandle | null>(null)
  const [state, setState] = useState<PlayerState>({ activeCardId: null, activeClip: null, currentTime: 0, playing: false, hasVideo: false, duration: 0 })
  const playClip = useCallback((clip: Clip, cardId?: string) => ref.current?.play(clip, cardId), [])
  const pause = useCallback(() => ref.current?.pause(), [])
  const value = useMemo(() => ({ ...state, playClip, pause }), [state, playClip, pause])
  return <Ctx.Provider value={value}>{children(ref, setState)}</Ctx.Provider>
}

const KIND_COLOR: Record<string, string> = {
  ingredient: 'var(--accent-2)',
  term: 'var(--glow)',
  condition: 'var(--accent)',
  secret: 'var(--warning)',
  step: 'var(--ink-muted)',
  checkpoint: 'var(--success)',
}

interface ClipPlayerProps {
  video?: RecipeVideo
  cards: Card[]
  onState?: (s: PlayerState) => void
  /** Demo only: let the user attach the local input file so clips can play. */
  onAttachLocal?: (file: File) => void
  /** Live only: fetch a fresh pre-signed video URL. */
  onRefresh?: () => void
  /** Subtitle for the active clip. Off by default; the CC button shows it. */
  caption?: ReactNode
  label?: string
  /** Shown under the picture, e.g. "AI-generated cooking footage for demonstration · AI voices". */
  disclosure?: string
}

/**
 * Plays exact intervals of the source video. Stops at the clip's end using
 * requestVideoFrameCallback where available (frame-accurate), else timeupdate.
 * The timeline shows each card's real clip range as a coloured segment.
 */
export const ClipPlayer = forwardRef<ClipPlayerHandle, ClipPlayerProps>(function ClipPlayer({ video, cards, onState, onAttachLocal, onRefresh, caption, label, disclosure }, ref) {
  const v = useRef<HTMLVideoElement>(null)
  const [clip, setClip] = useState<Clip | null>(null)
  const [cardId, setCardId] = useState<string | null>(null)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [duration, setDuration] = useState(video?.durationSec ?? 0)
  const [error, setError] = useState<string | null>(null)
  const [cc, setCc] = useState(false)
  const endRef = useRef<number | null>(null)
  /** A play() waiting for metadata; replaced (and removed) by any newer request. */
  const pendingStart = useRef<(() => void) | null>(null)

  /** Free seeking leaves any clip: no stale caption, highlight or end boundary. */
  const seek = (to: number) => {
    const el = v.current
    if (!el) return
    if (pendingStart.current) el.removeEventListener('loadedmetadata', pendingStart.current)
    pendingStart.current = null
    endRef.current = null
    setClip(null)
    setCardId(null)
    el.currentTime = Math.min(Math.max(0, to), total)
  }

  const total = duration || Math.max(1, ...cards.map((c) => c.clip?.endSec ?? 0))

  // A new video (e.g. a refreshed link) starts with a clean slate; pending starts are dropped.
  useEffect(() => {
    setError(null)
    setDuration(video?.durationSec ?? 0)
    const el = v.current
    return () => {
      if (pendingStart.current) el?.removeEventListener('loadedmetadata', pendingStart.current)
      pendingStart.current = null
    }
  }, [video?.url, video?.durationSec])

  // Share state with the cards at 10 Hz: enough for progress rings, cheap for re-renders.
  const tShared = Math.round(t * 10) / 10
  useEffect(() => {
    onState?.({ activeCardId: cardId, activeClip: clip, currentTime: tShared, playing, hasVideo: !!video?.url && !error, duration })
  }, [cardId, clip, tShared, playing, video?.url, error, duration, onState])

  // Frame-accurate stop at the clip end.
  useEffect(() => {
    const el = v.current
    if (!el || !playing) return
    let handle = 0
    const hasRVFC = 'requestVideoFrameCallback' in el
    const check = () => {
      const now = el.currentTime
      setT(now)
      if (endRef.current != null && now >= endRef.current - 0.02) {
        el.pause()
        // Rest on the clip's own last frame, not the first frame of the next moment.
        el.currentTime = Math.max(0, endRef.current - 0.04)
        endRef.current = null
        return
      }
      handle = hasRVFC ? (el as HTMLVideoElement).requestVideoFrameCallback(check) : requestAnimationFrame(check)
    }
    handle = hasRVFC ? el.requestVideoFrameCallback(check) : requestAnimationFrame(check)
    return () => {
      if (hasRVFC) el.cancelVideoFrameCallback(handle)
      else cancelAnimationFrame(handle)
    }
  }, [playing])

  useImperativeHandle(
    ref,
    () => ({
      play(c: Clip, id?: string) {
        setClip(c)
        setCardId(id ?? null)
        const el = v.current
        if (!el || !video?.url) return
        endRef.current = c.endSec
        if (pendingStart.current) el.removeEventListener('loadedmetadata', pendingStart.current)
        const start = () => {
          pendingStart.current = null
          el.currentTime = c.startSec
          safePlay(el, setError)
        }
        if (el.readyState >= 1) start()
        else {
          pendingStart.current = start
          el.addEventListener('loadedmetadata', start, { once: true })
        }
      },
      pause() {
        // A play() still waiting for metadata must not start later.
        if (pendingStart.current) v.current?.removeEventListener('loadedmetadata', pendingStart.current)
        pendingStart.current = null
        endRef.current = null
        v.current?.pause()
      },
    }),
    [video?.url],
  )

  const clipProgress = clip ? Math.min(1, Math.max(0, (t - clip.startSec) / Math.max(0.01, clip.endSec - clip.startSec))) : 0

  return (
    <div className="card-surface relative overflow-hidden rounded-[1.75rem]">
      {label && (
        <div className="absolute left-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur">{label}</div>
      )}
      <div className="relative aspect-video bg-[#0d0a08]">
        {video?.url ? (
          <video
            ref={v}
            src={video.url}
            poster={video.posterUrl}
            playsInline
            preload="metadata"
            muted={muted}
            className="size-full object-contain"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onPlay={() => {
              setPlaying(true)
              setError(null)
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onSeeked={(e) => setT(e.currentTarget.currentTime)}
            onError={() =>
              setError(onRefresh ? 'The video link has expired or can’t be played.' : 'This video can’t be played in the browser.')
            }
          />
        ) : (
          <div className="grid size-full place-items-center p-6 text-center text-white/80">
            <div>
              <Film className="mx-auto mb-3 opacity-70" size={30} aria-hidden />
              <p className="font-display text-xl text-white">No video attached</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-white/60">
                Clip timings and her words are still here. {onAttachLocal ? 'Choose the input file to hear each clip.' : ''}
              </p>
              {onAttachLocal && (
                <label className="btn mt-4 cursor-pointer bg-white/10 text-white hover:bg-white/20">
                  <Upload size={16} aria-hidden /> Choose video
                  <input type="file" accept="video/*,audio/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onAttachLocal(e.target.files[0])} />
                </label>
              )}
            </div>
          </div>
        )}

        {/* Caption layer for the active clip (opt-in) */}
        <AnimatePresence>
          {cc && caption && (
            <motion.div
              key={cardId ?? 'cap'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-4 bottom-4 text-center"
            >
              <span className="inline-block rounded-xl bg-black/65 px-3 py-1.5 text-[0.95rem] leading-snug text-white backdrop-blur">{caption}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div role="alert" className="absolute inset-x-3 top-3 flex items-center justify-between gap-3 rounded-xl bg-danger px-3 py-2 text-sm text-white">
            <span>{error}</span>
            {onRefresh && (
              <button
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-1 font-semibold hover:bg-white/30"
                onClick={() => {
                  setError(null)
                  onRefresh()
                }}
              >
                <RefreshCw size={13} aria-hidden /> Refresh video link
              </button>
            )}
          </div>
        )}
      </div>

      {/* Controls + chaptered timeline */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-ink transition-transform active:scale-95 disabled:opacity-40"
          disabled={!video?.url}
          onClick={() => {
            const el = v.current
            if (!el) return
            if (playing) el.pause()
            else {
              if (clip && el.currentTime >= clip.endSec - 0.05) el.currentTime = clip.startSec
              endRef.current = clip?.endSec ?? null
              safePlay(el, setError)
            }
          }}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause size={18} /> : <Play size={18} className="translate-x-px" />}
        </button>
        <div className="min-w-0 flex-1">
          <div
            className="relative h-2.5 cursor-pointer rounded-full bg-surface-2"
            role="slider"
            aria-label="Video position"
            aria-valuemin={0}
            aria-valuemax={Math.round(total)}
            aria-valuenow={Math.round(t)}
            tabIndex={video?.url ? 0 : -1}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              seek(((e.clientX - r.left) / r.width) * total)
            }}
            onKeyDown={(e) => {
              const el = v.current
              if (!el) return
              if (e.key === 'ArrowRight') {
                e.preventDefault()
                seek(el.currentTime + 1)
              }
              if (e.key === 'ArrowLeft') {
                e.preventDefault()
                seek(el.currentTime - 1)
              }
            }}
          >
            {cards
              .filter((c) => c.clip)
              .map((c) => (
                <span
                  key={c.id}
                  title={`${c.title} · ${fmtClip(c.clip!)}`}
                  className="absolute top-0 h-full rounded-full transition-opacity"
                  style={{
                    left: `${(c.clip!.startSec / total) * 100}%`,
                    width: `${Math.max(0.6, ((c.clip!.endSec - c.clip!.startSec) / total) * 100)}%`,
                    background: KIND_COLOR[c.kind],
                    opacity: cardId === c.id ? 0.95 : 0.35,
                  }}
                />
              ))}
            <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-ink shadow" style={{ left: `${(t / total) * 100}%` }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 whitespace-nowrap text-xs text-ink-muted tabular">
            <span>{fmtTime(t)}</span>
            {clip && (
              <span className="min-w-0 truncate font-semibold text-ink" title={`Clip ${fmtClip(clip)}, ${Math.round(clipProgress * 100)}% played`}>
                {fmtClip(clip)}
              </span>
            )}
            <span>{fmtTime(total)}</span>
          </div>
        </div>
        {clip && video?.url && (
          <button className="grid size-10 place-items-center rounded-full hover:bg-surface-2" onClick={() => replayClip(v.current, clip, endRef, setError)} aria-label="Replay clip">
            <RotateCcw size={17} />
          </button>
        )}
        {caption !== undefined && (
          <button
            className="grid size-10 place-items-center rounded-full hover:bg-surface-2"
            onClick={() => setCc((c) => !c)}
            aria-pressed={cc}
            aria-label={cc ? 'Hide subtitles' : 'Show subtitles'}
            title="Subtitles"
          >
            {cc ? <Captions size={18} /> : <CaptionsOff size={18} className="text-ink-muted" />}
          </button>
        )}
        <button className="grid size-10 place-items-center rounded-full hover:bg-surface-2" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} disabled={!video?.url}>
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>
      {(disclosure ?? video?.disclosure ?? ENV_DISCLOSURE) && video?.url && (
        <p className="border-t border-line px-4 py-2 text-center text-xs text-ink-muted">{disclosure ?? video?.disclosure ?? ENV_DISCLOSURE}</p>
      )}
    </div>
  )
})

function replayClip(el: HTMLVideoElement | null, clip: Clip, endRef: React.MutableRefObject<number | null>, onError: (m: string) => void) {
  if (!el) return
  el.currentTime = clip.startSec
  endRef.current = clip.endSec
  safePlay(el, onError)
}
