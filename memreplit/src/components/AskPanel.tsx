import { AnimatePresence, motion } from 'motion/react'
import { CornerDownLeft, Loader2, MessageCircleQuestion, Play, ShieldCheck, ShieldQuestion, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useApi } from '../lib/api'
import * as V from '../lib/api/validate'
import type { AskResponse, Card, Clip } from '../lib/api/types'
import { fmtClip } from '../lib/format'
import { EASE } from '../lib/motion'
import { SPEECH_LANGS, VOICE_ERROR_COPY, useDictation, useSpeaker } from '../lib/voice'
import { MicButton } from './MicButton'

interface Turn {
  id: number
  question: string
  mode: 'voice' | 'text'
  status: 'pending' | 'done' | 'error'
  response?: AskResponse
  error?: string
  ms?: number
}

export const SUGGESTIONS = [
  'My chilli powder is stronger. What did Dadi say about adjusting it?',
  'What went in right after the chilli?',
  'How much jaggery should I add?',
  'What is aavapindi?',
]

export function AskPanel({
  recipeId,
  cards,
  onCite,
  cookName = 'Dadi',
  canPlay = true,
}: {
  recipeId: string
  cards: Card[]
  onCite: (clip: Clip, cardId: string) => void
  cookName?: string
  /** False when the recording can't be played yet: "Hear Dadi explain" is disabled, not broken. */
  canPlay?: boolean
}) {
  const { api } = useApi()
  const [lang, setLang] = useState<string>('en-IN')
  const dict = useDictation(lang)
  const speaker = useSpeaker()
  const [text, setText] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [fromVoice, setFromVoice] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pending = useRef(new Set<AbortController>())
  const [autoSend, setAutoSend] = useState(true)

  /** Bumped whenever the assistant must go quiet: anything queued before that stays silent. */
  const voiceGen = useRef(0)
  /** Silence the assistant: before Dadi's clip plays, on close, on unmount. */
  const hush = () => {
    voiceGen.current++
    audioRef.current?.pause()
    audioRef.current = null
    speaker.cancel()
  }

  useEffect(() => {
    const live = pending.current
    return () => {
      voiceGen.current++
      live.forEach((c) => c.abort())
      live.clear()
      audioRef.current?.pause()
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
    }
  }, [])

  // Recognised speech: sent straight away (the bubble shows what was heard), or left in the box to edit.
  useEffect(() => {
    if (!dict.finalText) return
    if (autoSend) void send(dict.finalText, 'voice')
    else {
      setText(dict.finalText)
      setFromVoice(true)
      inputRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dict.finalText])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [turns])

  const send = async (question: string, mode: 'voice' | 'text') => {
    const q = question.trim()
    if (!q) return
    const id = Date.now()
    setTurns((t) => [...t, { id, question: q, mode, status: 'pending' }])
    setText('')
    setFromVoice(false)
    dict.reset()
    const started = performance.now()
    const ctrl = new AbortController()
    pending.current.add(ctrl)
    const gen = voiceGen.current
    try {
      // Citations must point at this recipe's real cards and seconds, or they're dropped.
      const response = V.ask(await api.ask(recipeId, { question: q, inputMode: mode }, ctrl.signal), cards, recipeId)
      const ms = Math.round(performance.now() - started)
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, status: 'done', response, ms } : x)))
      // If Dadi's clip started (or the panel closed) while we waited, stay quiet.
      if (mode === 'voice' && gen === voiceGen.current) speakAnswer(response)
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, status: 'error', error: (e as Error).message } : x)))
    } finally {
      pending.current.delete(ctrl)
    }
  }

  const speakAnswer = (r: AskResponse) => {
    hush()
    const gen = voiceGen.current
    if (r.audioUrl) {
      const a = new Audio(r.audioUrl)
      audioRef.current = a
      a.play().catch((e: Error) => {
        // Paused on purpose (hush) → stay silent. Only a real playback failure falls back to the browser voice.
        if (e.name === 'AbortError' || gen !== voiceGen.current || audioRef.current !== a) return
        void speaker.speak(r.answer, 'en-IN')
      })
    } else void speaker.speak(r.answer, 'en-IN')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(text, fromVoice ? 'voice' : 'text')
  }

  const cardTitle = (id: string) => cards.find((c) => c.id === id)?.title ?? id
  const listening = dict.status === 'listening' || dict.status === 'starting'

  return (
    <section aria-labelledby="ask-title" className="card-surface flex flex-col overflow-hidden rounded-[1.75rem]">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-accent">
            <MessageCircleQuestion size={18} aria-hidden />
          </span>
          <div>
            <h2 id="ask-title" className="text-xl leading-tight">
              Ask about {cookName}’s recipe
            </h2>
            <p className="text-xs text-ink-muted">Answers come only from what was said in the recording.</p>
          </div>
        </div>
      </header>

      <div ref={listRef} className="max-h-[26rem] min-h-[8rem] flex-1 space-y-4 overflow-y-auto px-5 py-4" aria-live="polite">
        {turns.length === 0 && (
          <div>
            <p className="text-sm text-ink-muted">Try one of these:</p>
            <div className="mt-2 flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => void send(s, 'text')} className="rounded-2xl border border-line px-4 py-2.5 text-left text-[0.95rem] transition-colors hover:border-accent hover:bg-surface-2">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {turns.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE.enter } }} className="space-y-2">
              <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-accent-ink">
                <p>{t.question}</p>
                {t.mode === 'voice' && <p className="mt-0.5 text-[0.7rem] opacity-80">Asked by voice</p>}
              </div>
              {t.status === 'pending' && (
                <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md bg-surface-2 px-4 py-2.5 text-ink-muted">
                  <Loader2 size={15} className="animate-spin" aria-hidden /> Looking through {cookName}’s words…
                </div>
              )}
              {t.status === 'error' && (
                <div role="alert" className="w-fit max-w-[88%] rounded-2xl rounded-bl-md border border-danger/40 bg-danger/5 px-4 py-2.5 text-danger">
                  {t.error}
                  <button className="ml-2 font-semibold underline" onClick={() => void send(t.question, t.mode)}>
                    Retry
                  </button>
                </div>
              )}
              {t.status === 'done' && t.response && (
                <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3">
                  <p className="text-[1.02rem] leading-relaxed">{t.response.answer}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {t.response.grounded ? (
                      <span className="chip text-success">
                        <ShieldCheck size={12} aria-hidden /> From her words
                      </span>
                    ) : t.response.refused ? (
                      <span className="chip text-warning">
                        <ShieldQuestion size={12} aria-hidden /> Not in the recording
                      </span>
                    ) : (
                      <span className="chip text-warning">
                        <ShieldQuestion size={12} aria-hidden /> No source found
                      </span>
                    )}
                    {t.response.noAmount && <span className="chip text-ink-muted">◇ No amount was said</span>}
                    <button className="chip !border-line-strong text-ink-muted hover:text-ink" onClick={() => speakAnswer(t.response!)} aria-label="Read the answer aloud">
                      <Volume2 size={11} aria-hidden /> Read aloud
                    </button>
                  </div>
                  {t.response.citations
                    .filter((c) => c.clip)
                    .map((c, i) => (
                      <button
                        key={i}
                        disabled={!canPlay}
                        title={canPlay ? undefined : 'The recording isn’t available to play yet'}
                        className="btn btn-primary mt-3 w-full !justify-start !gap-3 !rounded-2xl !py-2.5 text-left"
                        onClick={() => {
                          hush()
                          onCite(c.clip!, c.cardId)
                        }}
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-ink/15">
                          <Play size={15} aria-hidden className="translate-x-px" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-tight">
                          <span>Hear {cookName} explain</span>
                          <span className="truncate text-xs font-medium opacity-85 tabular">
                            {cardTitle(c.cardId)} · {fmtClip(c.clip!)}
                          </span>
                        </span>
                      </button>
                    ))}
                  <p className="mt-2 text-[0.7rem] text-ink-muted tabular">
                    {t.ms != null && `Answered in ${t.ms} ms`}
                    {t.response.model && ` · ${t.response.model}`}
                    {api.mode === 'demo' && ' · demo answer, not Bedrock'}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={onSubmit} className="border-t border-line p-3">
        {(listening || dict.interim) && (
          <p className="px-2 pb-2 text-sm text-ink-muted" aria-live="polite">
            {dict.interim ? <span className="italic text-ink">{dict.interim}…</span> : `Listening in ${SPEECH_LANGS.find((l) => l.code === lang)?.label}…`}
          </p>
        )}
        {dict.status === 'error' && dict.error && dict.error !== 'aborted' && (
          <p role="alert" className="px-2 pb-2 text-sm text-warning">
            {VOICE_ERROR_COPY[dict.error]}
          </p>
        )}
        <div className="flex items-end gap-2">
          <MicButton status={dict.status} onStart={dict.start} onStop={dict.stop} />
          <div className="relative flex-1">
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <textarea
              id="ask-input"
              data-autofocus
              ref={inputRef}
              rows={1}
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (!e.target.value) setFromVoice(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void send(text, fromVoice ? 'voice' : 'text')
                }
              }}
              placeholder={`Ask about ${cookName}’s recipe`}
              className="block max-h-32 min-h-[52px] w-full resize-none rounded-[1.4rem] border border-line-strong bg-bg/60 px-4 py-3.5 pr-12 outline-none transition-colors focus:border-accent"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-accent text-accent-ink transition-opacity disabled:opacity-30"
              aria-label="Send question"
            >
              <CornerDownLeft size={16} />
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1.5 px-1">
          <span className="text-xs text-ink-muted">Speak in</span>
          {SPEECH_LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${lang === l.code ? 'bg-ink text-bg' : 'text-ink-muted hover:bg-surface-2'}`}
              aria-pressed={lang === l.code}
            >
              {l.label}
            </button>
          ))}
          <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted">
            <input type="checkbox" checked={autoSend} onChange={(e) => setAutoSend(e.target.checked)} className="accent-[var(--accent)]" />
            Send when I stop speaking
          </label>
        </div>
      </form>
    </section>
  )
}
