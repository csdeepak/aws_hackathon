import type { CardKind, Clip, Quantity } from './api/types'

export function fmtTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) sec = 0
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function fmtClip(c: Clip) {
  return `${fmtTime(c.startSec)}–${fmtTime(c.endSec)}`
}

export function fmtPrecise(sec: number) {
  return sec.toFixed(1) + 's'
}

export function fmtDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`
  return `${(n / 1024 ** 3).toFixed(2)} GB`
}

export const KIND_LABEL: Record<CardKind, string> = {
  ingredient: 'Ingredient',
  term: 'Term',
  condition: 'Depends',
  secret: 'Her secret',
  step: 'Step',
  checkpoint: 'Checkpoint',
}

/** Codex: three distinct labels; never silently turn "not specified" into "estimated". */
export function quantityLabel(q?: Quantity): { label: string; mark: string; tone: 'success' | 'warning' | 'muted' } {
  if (!q || q.status === 'unknown' || q.value == null) return { label: 'Not specified', mark: '◇', tone: 'muted' }
  if (q.status === 'confirmed') return { label: 'Confirmed', mark: '✓', tone: 'success' }
  return { label: 'Estimated', mark: '≈', tone: 'warning' }
}

export function quantityText(q?: Quantity) {
  if (!q || q.value == null) return null
  return `${q.value}${q.unit ? ` ${q.unit}` : ''}`
}

export const LANG_NAME: Record<string, string> = {
  'te-IN': 'Telugu',
  'en-IN': 'English (India)',
  'hi-IN': 'Hindi',
  'kn-IN': 'Kannada',
  'ta-IN': 'Tamil',
  'en-US': 'English (US)',
}

export function langName(code?: string) {
  return code ? (LANG_NAME[code] ?? code) : 'Unknown'
}
