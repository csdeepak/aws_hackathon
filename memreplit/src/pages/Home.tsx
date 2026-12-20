import { motion } from 'motion/react'
import { ArrowRight, AudioLines, Camera, ChefHat, Clock, Eye, Layers, MessageSquareHeart, ScanEye, Sparkles, Video } from 'lucide-react'
import { Link } from 'react-router'
import { Tilt } from '../components/Tilt'
import { JarStage } from '../components/three/JarStage'
import { useApi } from '../lib/api'
import { fmtDate } from '../lib/format'
import { useAsync } from '../lib/hooks'
import { EASE, fadeUp, stagger } from '../lib/motion'

function Door({ to, icon: Icon, kicker, title, body, cta, tone }: { to: string; icon: typeof Video; kicker: string; title: string; body: string; cta: string; tone: string }) {
  return (
    <motion.div variants={fadeUp} className="h-full">
      <Link to={to} className="group block h-full rounded-[2rem]">
        <Tilt max={5} className="h-full rounded-[2rem]">
          <article className="card-surface grain relative flex h-full flex-col overflow-hidden rounded-[2rem] p-7 sm:p-9">
            <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full opacity-25 blur-3xl transition-transform duration-700 group-hover:scale-125" style={{ background: tone }} />
            <span className="relative grid size-14 place-items-center rounded-2xl text-accent-ink" style={{ background: tone }}>
              <Icon size={26} aria-hidden />
            </span>
            <p className="eyebrow relative mt-8">{kicker}</p>
            <h2 className="relative mt-2 text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.05]">{title}</h2>
            <p className="relative mt-3 max-w-md text-[1.05rem] text-ink-muted">{body}</p>
            <span className="btn btn-primary relative mt-8 self-start">
              {cta} <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </article>
        </Tilt>
      </Link>
    </motion.div>
  )
}

function RecentRecipes() {
  const { api } = useApi()
  const s = useAsync((signal) => api.listRecipes(signal), [api])
  if (s.status !== 'success' || s.data.length === 0) return null
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16" aria-labelledby="recent">
      <div className="flex items-end justify-between gap-4">
        <h2 id="recent" className="text-[clamp(1.6rem,3vw,2.2rem)]">
          Recipes you’ve kept
        </h2>
        <Link to="/recipes" className="link-underline text-sm font-semibold text-accent">
          All recipes →
        </Link>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.data.slice(0, 3).map((r) => (
          <li key={r.id}>
            <div className="card-surface flex items-center gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5">
              <span className="font-display grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-xl italic text-accent-ink" aria-hidden>
                {(r.cookName ?? r.title).charAt(0)}
              </span>
              <Link to={`/recipes/${r.id}`} className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{r.title}</span>
                <span className="block text-sm text-ink-muted">
                  {r.cardCount} steps · {fmtDate(r.createdAt)}
                </span>
              </Link>
              <Link to={`/recipes/${r.id}/cook`} className="chip shrink-0 text-accent hover:bg-accent hover:text-accent-ink" aria-label={`Cook ${r.title}`}>
                <ChefHat size={12} aria-hidden /> Cook
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

const CREATE_STEPS = [
  { icon: Camera, title: 'Record her cooking', body: 'Camera and microphone beside the stove. Tap Mark step, Wait or Now as she cooks.' },
  { icon: AudioLines, title: 'Her words become cards', body: 'Amazon Transcribe hears Telugu and English with exact times; Amazon Bedrock drafts the steps, her secret and the important moments.' },
  { icon: Layers, title: 'The family checks it', body: 'Fix what was misheard, confirm amounts only as she said them, and pick her Wait and Now moments.' },
]
const REPLICATE_STEPS = [
  { icon: ChefHat, title: 'Set up like her', body: 'Tripod beside your stove, pan inside the outline. Camera and voice start together.' },
  { icon: MessageSquareHeart, title: 'Her voice guides you', body: 'Each step plays her own clip. Say “next”, “repeat”, “why” or “how much”.' },
  { icon: ScanEye, title: 'The camera checks your pan', body: 'Say “check”: AWS Lambda asks Amazon Bedrock what it sees, our rule compares it with her Wait and Now.' },
]

export default function Home() {
  return (
    <>
      <section className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pt-4 lg:min-h-[calc(100dvh-8rem)] lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.p variants={fadeUp} initial="hidden" animate="show" className="eyebrow mb-5 flex items-center gap-2">
            <span className="inline-block h-px w-8 bg-current" /> MemReplit · memory replicator
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE.enter }}
            className="text-[clamp(2.5rem,5.6vw,4.7rem)] leading-[0.98] tracking-[-0.03em]"
          >
            Record her cooking once.
            <br />
            <em className="text-accent">Cook it with her, anytime.</em>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: EASE.enter }} className="mt-6 max-w-xl text-[1.15rem] leading-relaxed text-ink-muted">
            Some recipes aren’t written in grams. MemReplit keeps her steps, her words, her secret and her timing, then guides you through
            your own pan with her voice and her eyes.
          </motion.p>
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            <li className="flex items-center gap-2">
              <AudioLines size={15} className="text-accent" aria-hidden /> Telugu + English, mid-sentence
            </li>
            <li className="flex items-center gap-2">
              <Eye size={15} className="text-accent" aria-hidden /> Follows her eyes, not her clock
            </li>
            <li className="flex items-center gap-2">
              <Clock size={15} className="text-accent" aria-hidden /> Her time per step, as a guide
            </li>
          </motion.ul>
        </div>
        <JarStage className="mx-auto aspect-square w-full max-w-[32rem]" />
      </section>

      <motion.section variants={stagger(0.08)} initial="hidden" animate="show" className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-2" aria-label="The two parts of MemReplit">
        <Door
          to="/create"
          icon={Video}
          kicker="Part 1"
          title="Create a recipe"
          body="Set the phone beside her stove and let her cook and talk. MemReplit turns it into step cards with her clips, her secret and a timeline."
          cta="Start recording"
          tone="var(--accent-2)"
        />
        <Door
          to="/replicate"
          icon={ChefHat}
          kicker="Part 2"
          title="Replicate a recipe"
          body="Pick a saved recipe and set up your tripod. Her voice guides each step, and the camera tells you when your pan looks like hers."
          cta="Choose a recipe"
          tone="var(--accent)"
        />
      </motion.section>

      <RecentRecipes />

      <section className="mx-auto max-w-6xl px-5 py-20" aria-labelledby="how">
        <h2 id="how" className="max-w-3xl text-[clamp(2rem,4vw,3.2rem)] leading-[1.05]">
          Two parts, <em className="text-accent">one memory</em>.
        </h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          {[
            { label: 'Create', steps: CREATE_STEPS, tone: 'var(--accent-2)' },
            { label: 'Replicate', steps: REPLICATE_STEPS, tone: 'var(--accent)' },
          ].map((part) => (
            <motion.ol key={part.label} variants={stagger(0.07)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10%' }} className="space-y-3">
              <p className="eyebrow" style={{ color: part.tone }}>
                {part.label}
              </p>
              {part.steps.map((s, i) => (
                <motion.li key={s.title} variants={fadeUp} className="card-surface flex gap-4 rounded-2xl p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2" style={{ color: part.tone }}>
                    <s.icon size={20} aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold">
                      <span className="tabular text-ink-muted">{i + 1}.</span> {s.title}
                    </p>
                    <p className="mt-1 text-[0.95rem] text-ink-muted">{s.body}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ol>
          ))}
        </div>
        <p className="mt-10 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <Sparkles size={15} className="text-accent" aria-hidden /> Built on Amazon S3 · Amazon Transcribe · Amazon Bedrock · AWS Lambda · Amazon CloudWatch. Bedrock describes, our code decides.
        </p>
      </section>

      <footer className="mx-auto max-w-6xl border-t border-line px-5 py-8 text-sm text-ink-muted">
        MemReplit, for WeMakeDevs Winter Hacks on AWS. Amounts appear only when someone said them. “Now” means her pan looked like this; it never means the food is safe.
      </footer>
    </>
  )
}
