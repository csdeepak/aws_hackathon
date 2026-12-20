import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, AudioLines, BookOpenCheck, Camera, Cloud, Database, FileAudio, Layers, Play, ScanEye, Sparkles, Upload } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { Footer } from '../components/Shell'
import { QCard } from '../components/QCard'
import { Magnetic, Tilt } from '../components/Tilt'
import { JarStage } from '../components/three/JarStage'
import { useApi } from '../lib/api'
import { SAMPLE_CARDS, SAMPLE_RECIPE_ID } from '../lib/api/demo'
import { useAsync } from '../lib/hooks'
import { EASE, fadeUp, stagger } from '../lib/motion'

function useFeaturedHref() {
  const { api } = useApi()
  const featured = (import.meta.env.VITE_FEATURED_RECIPE_ID as string | undefined) || (api.mode === 'demo' ? SAMPLE_RECIPE_ID : null)
  return featured ? `/recipes/${featured}` : '/library'
}

/* ───────── Hero ───────── */

function SplitWords({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.75, ease: EASE.enter, delay: delay + i * 0.06 }}
          >
            {w}
            {'\u00a0'}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

function Hero() {
  const href = useFeaturedHref()
  const chilli = SAMPLE_CARDS.find((c) => c.id === 'chilli')!
  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-4 lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-[1.08fr_1fr] lg:gap-4">
      <div className="relative z-10">
        <motion.p variants={fadeUp} initial="hidden" animate="show" className="eyebrow mb-5 flex items-center gap-2">
          <span className="inline-block h-px w-8 bg-current" /> For the dishes that live in someone’s hands
        </motion.p>
        <h1 className="text-[clamp(2.5rem,5.4vw,4.6rem)] leading-[0.98] tracking-[-0.03em]">
          <SplitWords text="In Mumbai, I can buy Avakaya." />
          <br />
          <SplitWords text="I can’t buy Dadi’s." className="italic text-accent" delay={0.35} />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7, ease: EASE.enter }}
          className="mt-7 max-w-xl text-[1.15rem] leading-relaxed text-ink-muted"
        >
          Andaaz Se turns one cooking video into recipe cards you can follow, question and cook alongside: in her own words, with her own clips, and no
          invented grams.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.85, ease: EASE.enter }} className="mt-9 flex flex-wrap items-center gap-3">
          <Magnetic>
            <Link to={href} className="btn btn-primary !min-h-14 !px-7 text-[1.05rem]">
              <Play size={18} aria-hidden /> {href === '/library' ? 'Browse recipes' : 'Try Dadi’s recipe'}
            </Link>
          </Magnetic>
          <Link to="/create" className="btn btn-ghost !min-h-14 !px-6">
            <Upload size={17} aria-hidden /> Upload a cooking video
          </Link>
        </motion.div>
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted"
        >
          <li className="flex items-center gap-2">
            <AudioLines size={15} className="text-accent" aria-hidden /> Telugu + English, mid-sentence
          </li>
          <li className="flex items-center gap-2">
            <Play size={15} className="text-accent" aria-hidden /> Every card plays her moment
          </li>
          <li className="flex items-center gap-2">
            <Sparkles size={15} className="text-accent" aria-hidden /> “Not specified” is never a guess
          </li>
        </motion.ul>
      </div>

      <div className="relative lg:pb-[13rem]">
        <JarStage className="mx-auto aspect-square w-full max-w-[36rem]" />
        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -3 }}
          animate={{ opacity: 1, y: 0, rotate: -3 }}
          transition={{ duration: 0.9, delay: 0.9, ease: EASE.enter }}
          className="relative mx-auto -mt-12 w-[min(20rem,88%)] sm:-mt-20 lg:absolute lg:bottom-0 lg:-left-6 lg:mx-0 lg:mt-0 lg:w-[18rem]"
        >
          <Link
            to={href === '/library' ? href : `${href}?card=chilli`}
            className="block rounded-[1.75rem]"
            aria-label={href === '/library' ? 'Browse saved recipes' : 'Open the chilli card in Dadi’s recipe'}
          >
            <Tilt className="rounded-[1.75rem]">
              <QCard card={chilli} index={2} mini />
            </Tilt>
          </Link>
          <p className="mt-2 pl-3 text-xs text-ink-muted">Example card from Dadi’s recipe · tap to open it</p>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────── The blank in the notebook → Q cards ───────── */

function NotebookLine({ children, progress, at, className = '' }: { children: React.ReactNode; progress: MotionValue<number>; at: number; className?: string }) {
  const opacity = useTransform(progress, [at, at + 0.06], [0, 1])
  const x = useTransform(progress, [at, at + 0.06], [-8, 0])
  return (
    <motion.p style={{ opacity, x }} className={`h-10 leading-10 ${className}`}>
      {children}
    </motion.p>
  )
}

function NotebookToCards() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = scrollYProgress

  const noteScale = useTransform(p, [0.45, 0.7], [1, 0.82])
  const noteRotate = useTransform(p, [0.45, 0.7], [-1.5, -8])
  const noteX = useTransform(p, [0.45, 0.7], ['0%', '-62%'])
  const noteOpacity = useTransform(p, [0.62, 0.78], [1, 0.25])
  const caption1 = useTransform(p, [0.05, 0.12, 0.4, 0.48], [0, 1, 1, 0])
  const caption2 = useTransform(p, [0.55, 0.65, 1], [0, 1, 1])

  const cards = [SAMPLE_CARDS[0], SAMPLE_CARDS[2], SAMPLE_CARDS[4]]
  const c0x = useTransform(p, [0.5, 0.78], ['-40%', '0%'])
  const c1x = useTransform(p, [0.55, 0.83], ['-80%', '0%'])
  const c2x = useTransform(p, [0.6, 0.88], ['-120%', '0%'])
  const cOpacity = [useTransform(p, [0.5, 0.62], [0, 1]), useTransform(p, [0.55, 0.67], [0, 1]), useTransform(p, [0.6, 0.72], [0, 1])]
  const cRot = [useTransform(p, [0.5, 0.8], [-10, -3]), useTransform(p, [0.55, 0.85], [-12, 1.5]), useTransform(p, [0.6, 0.9], [-14, 4])]
  const cx = [c0x, c1x, c2x]

  if (reduce) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="max-w-2xl text-[clamp(2rem,4vw,3.2rem)] leading-tight">Her pen stops at “chilli ___ g”. Andaaz Se fills the gap with her reason, not a guess.</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <QCard key={c.id} card={c} index={i} compact />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[260vh]" aria-label="From a blank notebook to recipe cards">
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden pt-20">
        <div className="relative mx-auto w-full max-w-6xl px-5">
          <div className="relative mb-10 h-28 md:h-24">
            <motion.h2 style={{ opacity: caption1 }} className="absolute inset-0 max-w-3xl text-[clamp(1.9rem,4vw,3.2rem)] leading-tight">
              Her pen stops at <span className="italic text-accent">“chilli ___ g”.</span>
            </motion.h2>
            <motion.h2 style={{ opacity: caption2 }} className="absolute inset-0 max-w-3xl text-[clamp(1.9rem,4vw,3.2rem)] leading-tight">
              Andaaz Se keeps <span className="italic text-accent">her reason</span>, not a guess.
            </motion.h2>
          </div>

          <div className="relative h-[27rem]">
            {/* Notebook page */}
            <motion.div
              style={{ scale: noteScale, rotate: noteRotate, x: noteX, opacity: noteOpacity }}
              className="grain absolute left-1/2 top-0 z-10 w-[min(30rem,92vw)] -translate-x-1/2 overflow-hidden rounded-[1.25rem] border border-line bg-[#fbf6ea] px-8 pb-8 pt-10 text-[#2b2118] shadow-[0_30px_60px_-30px_rgba(40,20,10,.55)] md:left-[8%] md:translate-x-0"
            >
              <div aria-hidden className="absolute inset-y-0 left-12 w-px bg-[#e5a2a2]" />
              <div aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_39px,rgba(80,110,170,.22)_39px,rgba(80,110,170,.22)_40px)] bg-[position:0_44px]" />
              <div className="relative pl-8 font-[Instrument_Serif,Georgia,serif] text-[1.55rem] italic">
                <NotebookLine progress={p} at={0.04}>
                  Dadi’s Avakaya
                </NotebookLine>
                <NotebookLine progress={p} at={0.1}>
                  Mango: 1 kg
                </NotebookLine>
                <NotebookLine progress={p} at={0.16}>
                  Aavapindi… <span className="not-italic text-[#9a3b2a]">?</span>
                </NotebookLine>
                <NotebookLine progress={p} at={0.22}>
                  Chilli <span className="inline-block w-20 border-b-2 border-[#9a3b2a] align-middle" /> g
                  <motion.span aria-hidden animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} className="ml-1 inline-block h-6 w-0.5 bg-[#2b2118] align-middle" />
                </NotebookLine>
                <NotebookLine progress={p} at={0.28}>
                  Dadi’s secret, <span className="text-[#9a3b2a]">when?</span>
                </NotebookLine>
                <NotebookLine progress={p} at={0.34} className="text-[#9a3b2a]">
                  “Andaaz se, beta.”
                </NotebookLine>
              </div>
            </motion.div>

            {/* Q cards fan out of the page */}
            <div className="pointer-events-none absolute inset-0 z-0 hidden md:block">
              {cards.map((c, i) => (
                <motion.div
                  key={c.id}
                  style={{ x: cx[i], opacity: cOpacity[i], rotate: cRot[i], left: `${21 + i * 26}%` }}
                  className="pointer-events-auto absolute top-2 w-[16.5rem]"
                >
                  <QCard card={c} index={c.order - 1} mini />
                </motion.div>
              ))}
            </div>
            <div className="absolute inset-x-0 top-[23rem] grid gap-4 md:hidden">
              {cards.slice(1, 2).map((c) => (
                <motion.div key={c.id} style={{ opacity: cOpacity[1] }}>
                  <QCard card={c} index={c.order - 1} compact />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────── How it works ───────── */

const STEPS = [
  {
    icon: Camera,
    kicker: 'Capture',
    title: 'Prop the phone. Keep talking.',
    body: 'A phone beside the stove records her hands, the pan and her voice, including the “why” she says along the way.',
  },
  {
    icon: AudioLines,
    kicker: 'Understand',
    title: 'Her words, tied to her moments.',
    body: 'Speech is transcribed with timings, even when she switches between Telugu and English. Each step keeps the exact seconds she said it.',
  },
  {
    icon: BookOpenCheck,
    kicker: 'Follow',
    title: 'Cards, clips, answers, cook-along.',
    body: 'Ordered cards with her clip on each. Ask a question and get only what she said. Mount your phone and cook step by step.',
  },
]

function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <motion.div variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-15%' }}>
        <motion.p variants={fadeUp} className="eyebrow">
          How it works
        </motion.p>
        <motion.h2 variants={fadeUp} className="mt-3 max-w-3xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.05]">
          One cooking session becomes a recipe you can <em className="text-accent">revisit</em>.
        </motion.h2>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.kicker} variants={fadeUp}>
              <Tilt max={5} className="h-full rounded-[1.75rem]">
                <div className="card-surface grain relative h-full overflow-hidden rounded-[1.75rem] p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-accent">
                      <s.icon size={22} aria-hidden />
                    </span>
                    <span className="font-display text-5xl text-ink-muted/30 tabular">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="eyebrow mt-8 !text-accent">{s.kicker}</p>
                  <h3 className="mt-2 text-[1.6rem] leading-tight">{s.title}</h3>
                  <p className="mt-3 text-ink-muted">{s.body}</p>
                </div>
              </Tilt>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

/* ───────── Eyes, not clock ───────── */

function EyesNotClock() {
  return (
    <section className="relative overflow-hidden py-24">
      <div aria-hidden className="absolute inset-0 -z-10 bg-surface-2/60" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <motion.div variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-15%' }}>
          <motion.p variants={fadeUp} className="eyebrow">
            Checkpoints
          </motion.p>
          <motion.h2 variants={fadeUp} className="mt-3 text-[clamp(2rem,4vw,3.4rem)] leading-[1.05]">
            Follow her <em className="text-accent">eyes</em>, not her clock.
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-5 text-[1.1rem] text-ink-muted">
            Another stove, another pan, another brand of chilli: her timings won’t carry over. Her signs will. At a checkpoint, the cook-along compares
            one frame of your pan with her moments and says <strong className="text-ink">Wait</strong>, <strong className="text-ink">Now</strong>, or honestly,{' '}
            <strong className="text-ink">can’t compare</strong>.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <span className="chip text-warning">
              <ScanEye size={13} aria-hidden /> Wait: not like hers yet
            </span>
            <span className="chip text-success">
              <ScanEye size={13} aria-hidden /> Now: looks like her moment
            </span>
            <span className="chip text-ink-muted">◇ Can’t compare: adjust the camera</span>
          </motion.div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: 0.8, ease: EASE.enter }}
          className="relative grid grid-cols-2 gap-4"
        >
          {[
            { label: 'Wait', tone: 'var(--warning)', fill: 0.45, note: 'Pieces still pale' },
            { label: 'Now', tone: 'var(--success)', fill: 1, note: 'Every piece coated' },
          ].map((f, i) => (
            <figure key={f.label} className="card-surface overflow-hidden rounded-[1.5rem]" style={{ rotate: i ? '2deg' : '-2deg' }}>
              <div className="relative aspect-square overflow-hidden bg-[#1a120d]">
                <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
                  <defs>
                    <radialGradient id={`pan-${i}`} cx="50%" cy="45%" r="60%">
                      <stop offset="0" stopColor="#3a2a22" />
                      <stop offset="1" stopColor="#0f0a08" />
                    </radialGradient>
                  </defs>
                  <circle cx="100" cy="100" r="84" fill={`url(#pan-${i})`} stroke="#8d939a" strokeWidth="6" />
                  {Array.from({ length: 22 }).map((_, k) => {
                    const a = (k * 137.5 * Math.PI) / 180
                    const r = 14 + ((k * 23) % 58)
                    const coated = (k % 10) / 10 < f.fill
                    return (
                      <rect
                        key={k}
                        x={100 + Math.cos(a) * r - 9}
                        y={100 + Math.sin(a) * r - 6}
                        width="18"
                        height="12"
                        rx="4"
                        transform={`rotate(${k * 33} ${100 + Math.cos(a) * r} ${100 + Math.sin(a) * r})`}
                        fill={coated ? '#b3261a' : '#c9d27a'}
                        opacity={0.95}
                      />
                    )
                  })}
                </svg>
                <span className="absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-bold text-black" style={{ background: f.tone }}>
                  {f.label}
                </span>
              </div>
              <figcaption className="px-4 py-3 text-sm text-ink-muted">{f.note}</figcaption>
            </figure>
          ))}
          <p className="col-span-2 text-center text-xs text-ink-muted">Illustration. In the app, both sides are real frames.</p>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────── AWS ───────── */

const AWS = [
  { icon: Cloud, name: 'Amazon S3', does: 'Keeps her video private; the browser uploads straight to it with a pre-signed URL.' },
  { icon: FileAudio, name: 'Amazon Transcribe', does: 'Her words and when she said them. Telugu and Indian English in one recording.' },
  { icon: Sparkles, name: 'Amazon Bedrock', does: 'Turns the transcript into ordered cards, and answers questions only from her words.' },
  { icon: Layers, name: 'AWS Lambda', does: 'One small backend: upload, jobs, recipes, ask, check.' },
  { icon: Database, name: 'Amazon DynamoDB', does: 'Saved recipes and their clip ranges, so a reopened recipe is the same recipe.' },
]

function BuiltOnAws() {
  const { api } = useApi()
  const live = api.mode === 'live'
  // In live mode, each card shows what the backend's /health actually reports for that service.
  const health = useAsync((signal) => (live ? api.health(signal) : Promise.resolve(null)), [api, live])
  const statusOf = (name: string) => (health.status === 'success' && health.data ? health.data.services.find((x) => x.name === name)?.status : undefined)
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Built on AWS</p>
          <h2 className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3.2rem)] leading-[1.05]">Every answer can be traced back to her voice.</h2>
        </div>
        <p className="max-w-sm text-ink-muted">Open any recipe’s Evidence view to see the transcription job, the language it heard, and which seconds became which card.</p>
      </div>
      <motion.ul variants={stagger(0.06)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10%' }} className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {AWS.map((s) => (
          <motion.li key={s.name} variants={fadeUp} className="card-surface relative rounded-2xl p-5">
            {statusOf(s.name) && (
              <span
                className={`chip absolute right-3 top-3 !py-0 text-[0.65rem] ${statusOf(s.name) === 'ok' ? 'text-success' : statusOf(s.name) === 'down' ? 'text-danger' : 'text-warning'}`}
                title="Reported by the backend’s /health"
              >
                {statusOf(s.name) === 'ok' ? 'live' : statusOf(s.name)}
              </span>
            )}
            <s.icon size={20} className="text-accent" aria-hidden />
            <p className="mt-4 font-semibold">{s.name}</p>
            <p className="mt-1.5 text-sm text-ink-muted">{s.does}</p>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}

function FinalCta() {
  const href = useFeaturedHref()
  return (
    <section className="mx-auto max-w-6xl px-5">
      <div className="grain relative overflow-hidden rounded-[2.25rem] bg-ink px-8 py-16 text-bg md:px-16 md:py-20">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full opacity-40 blur-3xl" style={{ background: 'var(--glow)' }} />
        <div aria-hidden className="absolute -bottom-32 left-10 size-80 rounded-full opacity-30 blur-3xl" style={{ background: 'var(--accent)' }} />
        <div className="relative">
          <p className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.02]">
            Some recipes aren’t written in grams.
            <br />
            <em style={{ color: 'var(--glow)' }}>Keep them anyway.</em>
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to={href} className="btn bg-bg !min-h-14 !px-7 text-ink">
              <Play size={18} aria-hidden /> {href === '/library' ? 'Browse recipes' : 'Open Dadi’s recipe'}
            </Link>
            <Link to="/create" className="btn !min-h-14 border border-bg/30 !px-7 text-bg hover:bg-bg/10">
              Save your family’s <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <NotebookToCards />
      <HowItWorks />
      <EyesNotClock />
      <BuiltOnAws />
      <FinalCta />
      <Footer />
    </>
  )
}
