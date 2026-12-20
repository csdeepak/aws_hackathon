import { motion } from 'motion/react'
import { ArrowLeft, Check, ChefHat, Eye, Flag, Hourglass, Loader2, Save, ScanEye, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ClipPlayer, PlayerProvider, usePlayer, type ClipPlayerHandle } from '../components/ClipPlayer'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import type { Card, Checkpoint, Recipe } from '../lib/api/types'
import { KIND_LABEL, fmtTime, quantityLabel } from '../lib/format'
import { useAsync } from '../lib/hooks'
import { EASE } from '../lib/motion'

const SIMPLE = { notReady: 'not_ready', ready: 'ready' } as const

/** A checkpoint built from two plain sentences: what "not yet" and "ready" look like. */
function simpleCheckpoint(prev: Checkpoint | undefined, notReady: string, ready: string, mustSee: string): Checkpoint {
  const facts: Record<string, string> = { [SIMPLE.notReady]: notReady, [SIMPLE.ready]: ready }
  const must = mustSee
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
  must.forEach((m, i) => (facts[`must_${i}`] = m))
  return {
    version: prev?.version ?? 1,
    mode: 'decision',
    reviewed: !!(prev?.wait && prev?.now && notReady && ready),
    requires: prev?.requires,
    mustSee: must.map((_, i) => `must_${i}`),
    facts,
    wait: prev?.wait ? { ...prev.wait, expected: { [SIMPLE.notReady]: 'present', [SIMPLE.ready]: 'absent' } } : undefined,
    now: prev?.now ? { ...prev.now, expected: { [SIMPLE.notReady]: 'absent', [SIMPLE.ready]: 'present' } } : undefined,
    waitAdvice: prev?.waitAdvice,
    nowAdvice: prev?.nowAdvice,
  }
}

function isSimple(cp?: Checkpoint) {
  return !cp?.facts || (SIMPLE.notReady in cp.facts && SIMPLE.ready in cp.facts)
}

function CardEditor({ card, index, onChange, recipe }: { card: Card; index: number; onChange: (c: Card) => void; recipe: Recipe }) {
  const player = usePlayer()
  const q = card.quotes?.[0]
  const ql = quantityLabel(card.quantity)
  const cp = card.checkpoint
  const simple = isSimple(cp)
  const [notReady, setNotReady] = useState(simple ? (cp?.facts?.[SIMPLE.notReady] ?? card.expect?.notReadyCue ?? '') : '')
  const [ready, setReady] = useState(simple ? (cp?.facts?.[SIMPLE.ready] ?? card.expect?.readyCue ?? '') : '')
  const [must, setMust] = useState(
    simple
      ? (cp?.mustSee ?? [])
          .map((k) => cp?.facts?.[k])
          .filter(Boolean)
          .join(', ')
      : '',
  )
  const set = (patch: Partial<Card>) => onChange({ ...card, ...patch, reviewed: true })
  const setCp = (next: Checkpoint | undefined) => set({ checkpoint: next, kind: next ? 'checkpoint' : card.kind === 'checkpoint' ? 'step' : card.kind, reference: next ? { wait: around(next.wait?.atSec), now: around(next.now?.atSec) } : undefined })
  const around = (t?: number) => (t == null ? undefined : { startSec: Math.max(0, t - 1.2), endSec: t + 1.2 })
  const rebuild = (patch: { notReady?: string; ready?: string; must?: string; wait?: number; now?: number }) => {
    const base: Checkpoint = { ...(cp ?? { version: 1, mode: 'decision', reviewed: false }) }
    if (patch.wait != null) base.wait = { atSec: patch.wait }
    if (patch.now != null) base.now = { atSec: patch.now }
    if (!simple && cp) {
      // Rich checkpoint from the server: only the moments are edited here.
      setCp({ ...cp, wait: patch.wait != null ? { ...cp.wait, atSec: patch.wait } : cp.wait, now: patch.now != null ? { ...cp.now, atSec: patch.now } : cp.now })
      return
    }
    setCp(simpleCheckpoint(base, patch.notReady ?? notReady, patch.ready ?? ready, patch.must ?? must))
  }
  const marks = (recipe.markers ?? []).filter((m) => m.kind !== 'step')

  return (
    <motion.article layout="position" id={`card-${card.id}`} className={`card-surface scroll-mt-28 rounded-[1.75rem] p-6 ${player.activeCardId === card.id ? 'ring-2 ring-accent' : ''}`}>
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-display text-2xl text-ink-muted tabular">{String(index + 1).padStart(2, '0')}</span>
        <span className="eyebrow">{KIND_LABEL[card.kind]}</span>
        {card.reviewed && <span className="chip text-success">Edited by family</span>}
        <button
          className={`chip ml-auto ${card.important ? 'bg-accent !border-accent text-accent-ink' : 'text-ink-muted'}`}
          aria-pressed={!!card.important}
          onClick={() => set({ important: !card.important })}
        >
          <Star size={12} aria-hidden fill={card.important ? 'currentColor' : 'none'} /> Important
        </button>
        {card.clip && (
          <button className="chip text-accent hover:bg-accent hover:text-accent-ink" onClick={() => player.playClip(card.clip!, card.id)} disabled={!player.hasVideo}>
            ▶ {fmtTime(card.clip.startSec)}–{fmtTime(card.clip.endSec)}
          </button>
        )}
      </header>
      <label className="mt-4 block text-sm font-semibold">
        Step title
        <input value={card.title} onChange={(e) => set({ title: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2.5 font-display text-xl outline-none focus:border-accent" />
      </label>
      {q && (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <label className="block text-sm font-semibold">
            Her words (as heard)
            <textarea rows={2} value={q.original} onChange={(e) => set({ quotes: [{ ...q, original: e.target.value }, ...(card.quotes?.slice(1) ?? [])] })} className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2 italic outline-none focus:border-accent" />
          </label>
          <label className="block text-sm font-semibold">
            Meaning in English
            <textarea rows={2} value={q.translation ?? ''} onChange={(e) => set({ quotes: [{ ...q, translation: e.target.value }, ...(card.quotes?.slice(1) ?? [])] })} className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2 outline-none focus:border-accent" />
          </label>
        </div>
      )}
      <label className="mt-3 block text-sm font-semibold">
        Her reason (why), only if she said one
        <input value={card.why ?? ''} onChange={(e) => set({ why: e.target.value || undefined })} placeholder="e.g. otherwise it turns watery" className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2.5 outline-none focus:border-accent" />
      </label>

      {card.quantity && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-surface-2/60 p-3 text-sm">
          <span className="font-semibold">Amount</span>
          {card.quantity.value ? <span className="font-display text-2xl tabular">{card.quantity.value}</span> : <span className="text-ink-muted">◇ Not specified</span>}
          <span className={`chip ${ql.tone === 'success' ? 'text-success' : ql.tone === 'warning' ? 'text-warning' : 'text-ink-muted'}`}>
            {ql.mark} {ql.label}
          </span>
          {card.quantity.note && <span className="text-ink-muted">{card.quantity.note}</span>}
          {card.quantity.status === 'estimate' && card.quantity.value && (
            <button className="btn btn-primary !min-h-9 !px-3 text-sm" onClick={() => set({ quantity: { ...card.quantity!, value: card.quantity!.value!, status: 'confirmed', source: 'family', note: 'Confirmed by the family' } })}>
              <Check size={14} aria-hidden /> Confirm
            </button>
          )}
          {card.quantity.value && (
            <button className="btn btn-ghost !min-h-9 !px-3 text-sm" onClick={() => set({ quantity: { value: null, status: 'unknown', source: 'none', note: 'Removed by the family' } })}>
              <Trash2 size={14} aria-hidden /> Remove
            </button>
          )}
        </div>
      )}

      {/* Camera checkpoint */}
      <div className="mt-4 rounded-2xl border border-line p-4">
        <div className="flex flex-wrap items-center gap-3">
          <ScanEye size={18} className="text-success" aria-hidden />
          <p className="font-semibold">Camera checkpoint</p>
          <span className="text-sm text-ink-muted">Her “not yet” and “ready” moments, for the cook’s Check</span>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={!!cp} onChange={(e) => setCp(e.target.checked ? simpleCheckpoint(undefined, notReady, ready, must) : undefined)} className="size-4 accent-[var(--accent)]" />
            Use a checkpoint
          </label>
        </div>
        {cp && (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {(['wait', 'now'] as const).map((k) => {
                const at = cp[k]?.atSec
                return (
                  <div key={k} className="rounded-xl bg-surface-2/60 p-3">
                    <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: k === 'wait' ? 'var(--warning)' : 'var(--success)' }}>
                      {k === 'wait' ? <Hourglass size={15} aria-hidden /> : <Eye size={15} aria-hidden />} Her {k === 'wait' ? 'Wait (not yet)' : 'Now (ready)'}
                    </p>
                    <p className="font-display mt-1 text-xl tabular">{at != null ? fmtTime(at) : '—'}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button className="chip text-accent hover:bg-accent hover:text-accent-ink" disabled={!player.hasVideo} onClick={() => rebuild({ [k]: Math.round(player.currentTime * 10) / 10 })}>
                        Use video time {fmtTime(player.currentTime)}
                      </button>
                      {at != null && (
                        <button className="chip text-ink-muted hover:text-ink" disabled={!player.hasVideo} onClick={() => player.playClip({ startSec: Math.max(0, at - 1.2), endSec: at + 1.2 }, card.id)}>
                          ▶ Preview
                        </button>
                      )}
                      {marks
                        .filter((m) => m.kind === k)
                        .map((m, i) => (
                          <button key={i} className="chip text-ink-muted hover:text-ink" onClick={() => rebuild({ [k]: m.atSec })} title="A mark you tapped while recording">
                            <Flag size={11} aria-hidden /> {fmtTime(m.atSec)}
                          </button>
                        ))}
                    </div>
                  </div>
                )
              })}
            </div>
            {simple ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  What “not yet” looks like
                  <input value={notReady} onChange={(e) => (setNotReady(e.target.value), rebuild({ notReady: e.target.value }))} placeholder="Pale, uncoated pieces still showing" className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-semibold">
                  What “ready” looks like
                  <input value={ready} onChange={(e) => (setReady(e.target.value), rebuild({ ready: e.target.value }))} placeholder="Every visible piece coated red" className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-semibold sm:col-span-2">
                  Must always be visible (comma separated, optional)
                  <input value={must} onChange={(e) => (setMust(e.target.value), rebuild({ must: e.target.value }))} placeholder="mango pieces" className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2 outline-none focus:border-accent" />
                </label>
              </div>
            ) : (
              <ul className="space-y-1 text-sm text-ink-muted">
                {Object.entries(cp.facts ?? {}).map(([k, v]) => (
                  <li key={k}>
                    <span className="font-mono text-xs">{k}</span>: {v}
                  </li>
                ))}
              </ul>
            )}
            <p className={`text-sm ${cp.reviewed ? 'text-success' : 'text-warning'}`}>
              {cp.reviewed ? '✓ Ready for checks' : 'Pick both moments (they must look clearly different) and describe them. Until then the cook’s Check says “can’t compare”.'}
            </p>
          </div>
        )}
      </div>
    </motion.article>
  )
}

function Body({ recipe, wiring }: { recipe: Recipe; wiring: { ref: React.RefObject<ClipPlayerHandle | null>; onState: (s: never) => void } }) {
  const { api } = useApi()
  const navigate = useNavigate()
  const [cards, setCards] = useState(() => structuredClone(recipe.cards).sort((a, b) => a.order - b.order))
  const [title, setTitle] = useState(recipe.title)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  const original = useMemo(() => JSON.stringify({ t: recipe.title, c: [...recipe.cards].sort((a, b) => a.order - b.order) }), [recipe])
  const dirty = JSON.stringify({ t: title, c: cards }) !== original

  /** Problems that must be fixed before saving (bad moments). */
  const problems = cards.flatMap((c, i) => {
    if (!c.title.trim()) return [`Step ${i + 1} needs a title.`]
    const cp = c.checkpoint
    if (!cp) return []
    const dur = recipe.video?.durationSec
    const out: string[] = []
    const w = cp.wait?.atSec
    const n = cp.now?.atSec
    if (w != null && n != null && Math.abs(w - n) < 0.5) out.push(`Step ${i + 1}: her Wait and Now are the same moment.`)
    else if (w != null && n != null && w > n) out.push(`Step ${i + 1}: her Wait (not yet) should come before her Now (ready).`)
    if (dur && ((w != null && w > dur) || (n != null && n > dur))) out.push(`Step ${i + 1}: a moment is past the end of the video.`)
    return out
  })

  const save = async (andCook = false) => {
    if (problems.length) return setMsg({ tone: 'err', text: problems[0] })
    setSaving(true)
    setMsg(null)
    try {
      // 1. Cut her reference frames first, for checkpoints whose moments changed.
      const refs = new Map<string, Awaited<ReturnType<typeof api.setReferences>>>()
      for (const c of cards) {
        const before = recipe.cards.find((x) => x.id === c.id)?.checkpoint
        if (c.checkpoint && (before?.wait?.atSec !== c.checkpoint.wait?.atSec || before?.now?.atSec !== c.checkpoint.now?.atSec)) {
          refs.set(c.id, await api.setReferences(recipe.id, c.id, c.checkpoint.wait?.atSec, c.checkpoint.now?.atSec))
        }
      }
      // 2. Save the edits onto the server's latest copy (fresh ETag), with the returned frame ids and version.
      const fresh = refs.size ? await api.getRecipe(recipe.id) : recipe
      const finalCards = cards.map((c) => {
        const r = refs.get(c.id)
        if (!r || !c.checkpoint) return c
        return {
          ...c,
          checkpoint: {
            ...c.checkpoint,
            version: r.version,
            wait: c.checkpoint.wait ? { ...c.checkpoint.wait, frameId: r.waitFrameId ?? c.checkpoint.wait.frameId } : undefined,
            now: c.checkpoint.now ? { ...c.checkpoint.now, frameId: r.nowFrameId ?? c.checkpoint.now.frameId } : undefined,
          },
        }
      })
      // Only the cards this person changed are written; if someone else changed the same card meanwhile, stop.
      const key = (c?: Card) => JSON.stringify(c ? { t: c.title, q: c.quotes, w: c.why, a: c.quantity, i: c.important, e: c.expect } : null)
      const merged = fresh.cards.map((fc) => {
        const mine = finalCards.find((c) => c.id === fc.id)
        const orig = recipe.cards.find((c) => c.id === fc.id)
        if (!mine || JSON.stringify(mine) === JSON.stringify(orig)) return fc
        if (key(fc) !== key(orig)) throw new Error(`Someone else changed “${fc.title}” meanwhile. Reload to see their version, then make your change again.`)
        return mine
      })
      const freshTitle = title !== recipe.title ? title : fresh.title
      const saved = await api.saveRecipe({ ...fresh, title: freshTitle, cards: merged })
      setMsg({ tone: 'ok', text: `Saved · revision ${saved.revision ?? ''}`.trim() })
      navigate(andCook ? `/recipes/${recipe.id}/cook` : `/recipes/${recipe.id}`)
    } catch (e) {
      setMsg({ tone: 'err', text: (e as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24">
      <Link to={`/recipes/${recipe.id}`} className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={15} aria-hidden /> Back to the recipe
      </Link>
      <p className="eyebrow mt-5">Part 1 · Family review</p>
      <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Recipe name" className="font-display mt-1 w-full bg-transparent text-[clamp(2.2rem,4.5vw,3.4rem)] leading-tight outline-none focus:underline" />
      <p className="mt-2 max-w-2xl text-ink-muted">Fix anything misheard, keep amounts only as she said them, and choose the moments the camera should compare.</p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[40%_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ClipPlayer ref={wiring.ref} video={recipe.video} cards={recipe.cards} onState={wiring.onState as never} label="Her recording" />
          <p className="mt-3 text-sm text-ink-muted">Scrub to her moment, then tap “Use video time” on a checkpoint.</p>
        </div>
        <div className="space-y-5">
          {cards.map((c, i) => (
            <CardEditor key={c.id} card={c} index={i} recipe={recipe} onChange={(next) => setCards((cur) => cur.map((x) => (x.id === next.id ? next : x)))} />
          ))}
        </div>
      </div>

      <motion.div initial={{ y: 60 }} animate={{ y: 0, transition: { duration: 0.3, ease: EASE.enter } }} className="fixed inset-x-3 bottom-20 z-40 md:bottom-4">
        <div className="card-surface mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-full px-5 py-3">
          <span className={`text-sm ${msg?.tone === 'err' ? 'text-danger' : 'text-ink-muted'}`} role="status">
            {msg?.text ?? (dirty ? 'Unsaved changes' : 'No changes yet')}
          </span>
          <div className="ml-auto flex gap-2">
            <button className="btn btn-ghost !min-h-11" disabled={saving || !dirty} onClick={() => void save(false)}>
              {saving ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Save size={16} aria-hidden />} Save
            </button>
            <button className="btn btn-primary !min-h-11" disabled={saving} onClick={() => (dirty ? void save(true) : navigate(`/recipes/${recipe.id}/cook`))}>
              <ChefHat size={16} aria-hidden /> {dirty ? 'Save & cook' : 'Cook it'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function Review() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const s = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  if (s.status === 'loading') return <div className="mx-auto max-w-6xl px-5"><div className="skeleton h-64 w-full" aria-busy="true" /></div>
  if (s.status === 'error') return <div className="px-5 py-10"><ErrorState error={s.error} onRetry={s.reload} /></div>
  return <PlayerProvider>{(ref, onState) => <Body recipe={s.data} wiring={{ ref, onState: onState as never }} />}</PlayerProvider>
}
