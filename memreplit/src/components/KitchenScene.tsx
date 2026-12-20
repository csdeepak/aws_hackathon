/**
 * Small looping kitchen animations (SVG + CSS), one per kitchen action. Pure decoration:
 * aria-hidden, and still when the person prefers reduced motion (see kitchen.css).
 * The action for a step comes from its own words (actionFor), never from a model.
 */
import type { Card } from '../lib/api/types'
import './kitchen.css'

export const KITCHEN_ACTIONS = [
  'chop', 'grate', 'grind', 'blend', 'mix', 'stir', 'roast', 'fry', 'temper', 'boil', 'pour',
  'sprinkle', 'knead', 'roll', 'mash', 'rest', 'serve',
] as const
export type KitchenAction = (typeof KITCHEN_ACTIONS)[number]

export const ACTION_LABEL: Record<KitchenAction, string> = {
  chop: 'Chopping', grate: 'Grating', grind: 'Grinding', blend: 'Blending', mix: 'Mixing', stir: 'Stirring',
  roast: 'Roasting', fry: 'Frying', temper: 'Tempering', boil: 'Simmering', pour: 'Pouring', sprinkle: 'Adding spice',
  knead: 'Kneading', roll: 'Rolling', mash: 'Mashing', rest: 'Resting', serve: 'Serving',
}

/** First matching rule wins, so the specific verbs come before the general ones. */
const RULES: [KitchenAction, RegExp][] = [
  ['temper', /\b(temper|tadka|tadka|tempering|splutter|crackle|popu|tālimpu|thalimpu|curry leaves)\b/i],
  ['grate', /\b(grate|grated|grating|shred|scrape|jaggery|bellam|gur)\b/i],
  ['grind', /\b(grind|ground|powder|podi|crush|pound|mixie|mortar|pestle|masala paste)\b/i],
  ['blend', /\b(blend|blender|puree|purée|smooth paste|liquidi[sz]e)\b/i],
  ['knead', /\b(knead|dough|atta)\b/i],
  ['roll', /\b(roll|rolling|flatten|spread thin)\b/i],
  ['mash', /\b(mash|squash|press down)\b/i],
  ['chop', /\b(chop|cut|slice|dice|mince|pieces|halve|quarter|peel|mango|onion|tomato|knife)\b/i],
  ['roast', /\b(roast|roasted|dry roast|toast|toasted|brown)\w*/i],
  ['fry', /\b(fry|fried|saut[eé]|crisp|sear|golden)\b/i],
  ['boil', /\b(boil|simmer|cook for|pressure|whistle|steam|bubbl|reduce|thicken)\b/i],
  ['pour', /\b(pour|oil|water|milk|ghee|drizzle|liquid)\b/i],
  ['mix', /\b(mix|combine|coat|toss|fold|whisk|beat|together)\b/i],
  ['stir', /\b(stir|keep moving|turn)\b/i],
  ['sprinkle', /\b(salt|chilli|chili|spice|turmeric|sprinkle|season|methi|fenugreek|mustard|hing|asafoetida|cumin|jeera|pinch|andaaz)\b/i],
  ['rest', /\b(rest|wait|cool|dry|sun|ferment|soak|set aside|leave|store|jar|overnight|days?)\b/i],
  ['serve', /\b(serve|plate|taste|enjoy|ready|done)\b/i],
]

export function actionFor(card: Pick<Card, 'title' | 'body' | 'kind'> & { ingredients?: unknown }): KitchenAction {
  const text = `${card.title ?? ''} ${card.body ?? ''}`
  for (const [action, re] of RULES) if (re.test(text)) return action
  if (card.kind === 'ingredient') return 'sprinkle'
  if (card.kind === 'checkpoint') return 'rest'
  return 'stir'
}

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Art({ action }: { action: KitchenAction }) {
  switch (action) {
    case 'chop':
      return (
        <>
          <rect x="18" y="74" width="84" height="12" rx="4" className="k-board" />
          <g className="k-pieces">
            <rect x="30" y="64" width="9" height="9" rx="2" className="k-food" />
            <rect x="42" y="66" width="8" height="7" rx="2" className="k-food" />
            <rect x="53" y="65" width="9" height="8" rx="2" className="k-food" />
          </g>
          <rect x="66" y="58" width="22" height="15" rx="3" className="k-food k-loaf" />
          <g className="k-knife">
            <path d="M64 18 L64 56 L76 56 Z" className="k-blade" />
            <rect x="61" y="6" width="6" height="14" rx="2" className="k-handle" />
          </g>
        </>
      )
    case 'grate':
      return (
        <>
          <path d="M44 20 L76 20 L84 84 L36 84 Z" {...S} className="k-metal" />
          {[34, 46, 58, 70].map((y) => <path key={y} d={`M52 ${y} h4 M62 ${y} h4`} {...S} strokeWidth={2} />)}
          <g className="k-grate">
            <rect x="72" y="26" width="20" height="16" rx="4" className="k-food k-jaggery" />
          </g>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={46 + i * 8} y="88" width="5" height="3" rx="1" className={`k-food k-fall k-d${i}`} />)}
        </>
      )
    case 'grind':
      return (
        <>
          <path d="M28 60 Q60 102 92 60 Z" className="k-bowl" />
          <path d="M28 60 L92 60" {...S} />
          <g className="k-pestle">
            <rect x="54" y="14" width="12" height="50" rx="6" className="k-handle" />
          </g>
          {[0, 1, 2].map((i) => <circle key={i} cx={46 + i * 14} cy={66} r="3" className={`k-food k-pop k-d${i}`} />)}
        </>
      )
    case 'blend':
      return (
        <>
          <rect x="40" y="76" width="40" height="16" rx="5" className="k-handle" />
          <path d="M42 76 L46 22 L74 22 L78 76 Z" className="k-glass" {...S} />
          <g className="k-swirl" style={{ transformOrigin: '60px 54px' }}>
            <path d="M48 54 Q60 40 72 54 Q60 68 48 54" className="k-liquid" />
          </g>
          <rect x="44" y="14" width="32" height="8" rx="3" className="k-handle" />
        </>
      )
    case 'mix':
      return (
        <>
          <path d="M22 54 Q60 104 98 54 Z" className="k-bowl" />
          <ellipse cx="60" cy="56" rx="36" ry="6" className="k-food" />
          <g className="k-whisk" style={{ transformOrigin: '60px 56px' }}>
            <path d="M60 10 L60 34" {...S} />
            <path d="M60 34 Q48 52 60 60 Q72 52 60 34" {...S} strokeWidth={2.5} />
          </g>
        </>
      )
    case 'stir':
      return (
        <>
          <path d="M20 50 L100 50 L94 88 Q60 96 26 88 Z" className="k-pot" />
          <ellipse cx="60" cy="52" rx="38" ry="6" className="k-food" />
          <g className="k-spoon" style={{ transformOrigin: '60px 52px' }}>
            <path d="M74 8 L64 48" {...S} strokeWidth={4} />
            <ellipse cx="63" cy="52" rx="5" ry="3" className="k-handle" />
          </g>
          <Steam />
        </>
      )
    case 'roast':
      return (
        <>
          <path d="M16 62 Q60 86 92 62 Z" className="k-pan" />
          <path d="M92 64 L112 58" {...S} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={i} cx={30 + i * 9} cy={64} rx="3.5" ry="2.5" className={`k-seed-roast k-jump k-j${i % 6}`} />)}
          <g className="k-turn" style={{ transformOrigin: '60px 64px' }}>
            <path d="M76 24 L62 58" {...S} strokeWidth={4} />
            <path d="M56 58 L70 62" {...S} strokeWidth={5} />
          </g>
        </>
      )
    case 'fry':
      return (
        <>
          <path d="M16 62 Q60 86 92 62 Z" className="k-pan" />
          <path d="M92 64 L112 58" {...S} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={34 + i * 12} cy={66} r="3.5" className={`k-oil k-pop k-d${i % 4}`} />)}
          <g className="k-sizzle">
            <path d="M40 40 l4 -6 l4 6 M58 34 l4 -6 l4 6 M76 40 l4 -6 l4 6" {...S} strokeWidth={2} />
          </g>
        </>
      )
    case 'temper':
      return (
        <>
          <path d="M30 60 Q56 80 82 60 Z" className="k-pan" />
          <path d="M82 62 L108 54" {...S} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={40 + i * 7} cy={62} r="2.6" className={`k-seed k-jump k-j${i}`} />)}
          <path d="M44 56 q6 -10 12 0 q6 -10 12 0" {...S} strokeWidth={2} className="k-leaf" />
        </>
      )
    case 'boil':
      return (
        <>
          <path d="M22 44 L98 44 L92 90 Q60 98 28 90 Z" className="k-pot" />
          <path d="M14 46 L22 46 M98 46 L106 46" {...S} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={38 + i * 14} cy={60} r="4" className={`k-bubble k-d${i}`} />)}
          <Steam />
        </>
      )
    case 'pour':
      return (
        <>
          <g className="k-tilt" style={{ transformOrigin: '44px 30px' }}>
            <path d="M24 12 L56 12 L52 44 L28 44 Z" className="k-glass" {...S} />
            <path d="M28 30 L52 30 L52 44 L28 44 Z" className="k-liquid" />
            <path d="M56 14 L64 18" {...S} />
          </g>
          <path d="M64 20 Q66 50 66 70" className="k-stream" {...S} strokeWidth={4} />
          <path d="M34 72 Q66 96 98 72 Z" className="k-pan" />
        </>
      )
    case 'sprinkle':
      return (
        <>
          <g className="k-shake" style={{ transformOrigin: '60px 30px' }}>
            <rect x="48" y="10" width="24" height="30" rx="6" className="k-handle" />
            <rect x="48" y="10" width="24" height="8" rx="3" className="k-metal" />
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={50 + (i % 3) * 10} cy={46} r="2.4" className={`k-spice k-fall k-d${i % 4}`} />)}
          <path d="M26 74 Q60 100 94 74 Z" className="k-bowl" />
        </>
      )
    case 'knead':
      return (
        <>
          <rect x="16" y="80" width="88" height="8" rx="4" className="k-board" />
          <ellipse cx="60" cy="70" rx="28" ry="12" className="k-dough k-squash" style={{ transformOrigin: '60px 82px' }} />
          <g className="k-press">
            <path d="M44 30 Q60 22 76 30 L74 48 Q60 54 46 48 Z" className="k-hand" />
          </g>
        </>
      )
    case 'roll':
      return (
        <>
          <rect x="12" y="82" width="96" height="8" rx="4" className="k-board" />
          <ellipse cx="60" cy="78" rx="30" ry="5" className="k-dough k-spread" style={{ transformOrigin: '60px 78px' }} />
          <g className="k-roll">
            <rect x="26" y="62" width="68" height="12" rx="6" className="k-board" />
            <rect x="12" y="65" width="16" height="6" rx="3" className="k-handle" />
            <rect x="92" y="65" width="16" height="6" rx="3" className="k-handle" />
          </g>
        </>
      )
    case 'mash':
      return (
        <>
          <path d="M24 58 Q60 102 96 58 Z" className="k-bowl" />
          <ellipse cx="60" cy="62" rx="30" ry="6" className="k-food k-squash" style={{ transformOrigin: '60px 66px' }} />
          <g className="k-press">
            <path d="M60 10 L60 48" {...S} strokeWidth={5} />
            <path d="M44 52 L76 52" {...S} strokeWidth={5} />
          </g>
        </>
      )
    case 'rest':
      return (
        <>
          <rect x="36" y="30" width="48" height="58" rx="10" className="k-glass" {...S} />
          <rect x="40" y="22" width="40" height="10" rx="3" className="k-handle" />
          <path d="M40 58 h40 v24 q0 4 -4 4 h-32 q-4 0 -4 -4 Z" className="k-liquid" />
          <g className="k-sun">
            <circle cx="96" cy="20" r="8" className="k-glow" />
          </g>
          <circle cx="60" cy="48" r="9" {...S} strokeWidth={2} />
          <path d="M60 42 L60 48 L64 51" {...S} strokeWidth={2} className="k-tick" style={{ transformOrigin: '60px 48px' }} />
        </>
      )
    case 'serve':
      return (
        <>
          <ellipse cx="60" cy="80" rx="42" ry="9" className="k-board" />
          <path d="M34 76 Q60 50 86 76 Z" className="k-food" />
          <Steam />
          <g className="k-sparkle">
            <path d="M96 30 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" className="k-glow" />
          </g>
        </>
      )
  }
}

function Steam() {
  return (
    <g className="k-steam">
      {[44, 60, 76].map((x, i) => <path key={x} d={`M${x} 40 q-6 -8 0 -16 q6 -8 0 -16`} {...S} strokeWidth={2.5} className={`k-d${i}`} />)}
    </g>
  )
}

/** One animated kitchen action. size is the rendered width in pixels. */
export function KitchenScene({ action, size = 120, still = false, className = '' }: { action: KitchenAction; size?: number; still?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 100" width={size} height={(size * 100) / 120} aria-hidden className={`kitchen ${still ? 'kitchen-still' : ''} ${className}`} data-action={action}>
      <Art action={action} />
    </svg>
  )
}
