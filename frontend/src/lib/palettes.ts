/**
 * Twelve palettes. Eight come from the Codex (GPT-6.3-Astra, ultra) design review in
 * docs/design/codex-design-opinion.md; four are Claude's. Every pair used for text is
 * checked for WCAG AA by src/lib/palettes.test.ts.
 */
export interface Palette {
  id: string
  name: string
  mood: string
  scheme: 'light' | 'dark'
  source: 'Codex' | 'Claude'
  fonts: { display: string; body: string }
  bg: string
  surface: string
  surface2: string
  ink: string
  inkMuted: string
  accent: string
  /** Text on the accent button. */
  accentInk: string
  accent2: string
  success: string
  warning: string
  danger: string
  /** Glow / 3D lighting tint. */
  glow: string
}

const F = {
  fraunces: "'Fraunces Variable', 'Fraunces', Georgia, serif",
  sourceSans: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, sans-serif",
  newsreader: "'Newsreader Variable', 'Newsreader', Georgia, serif",
  dmSans: "'DM Sans Variable', 'DM Sans', system-ui, sans-serif",
  lora: "'Lora Variable', 'Lora', Georgia, serif",
  atkinson: "'Atkinson Hyperlegible', system-ui, sans-serif",
  literata: "'Literata Variable', 'Literata', Georgia, serif",
  inter: "'Inter Variable', 'Inter', system-ui, sans-serif",
  dmSerif: "'DM Serif Display', Georgia, serif",
  manrope: "'Manrope Variable', 'Manrope', system-ui, sans-serif",
  alegreya: "'Alegreya Variable', 'Alegreya', Georgia, serif",
  figtree: "'Figtree Variable', 'Figtree', system-ui, sans-serif",
  playfair: "'Playfair Display Variable', 'Playfair Display', Georgia, serif",
  instrument: "'Instrument Serif', Georgia, serif",
}

export const PALETTES: Palette[] = [
  {
    id: 'guntur-chilli',
    name: 'Guntur Chilli',
    mood: 'Sunlit kitchen, handwritten recipes, red chilli oil.',
    scheme: 'light',
    source: 'Codex',
    fonts: { display: F.fraunces, body: F.sourceSans },
    bg: '#FFF8ED',
    surface: '#FFFEFA',
    surface2: '#F3E6D1',
    ink: '#2B1B16',
    inkMuted: '#6E5549',
    accent: '#A62D1C',
    accentInk: '#FFFFFF',
    accent2: '#405C48',
    success: '#146353',
    warning: '#895200',
    danger: '#901441',
    glow: '#E9A23B',
  },
  {
    id: 'haldi-dusk',
    name: 'Haldi Dusk',
    mood: 'Tamarind-dark kitchen at night, turmeric light, chilli embers.',
    scheme: 'dark',
    source: 'Claude',
    fonts: { display: F.fraunces, body: F.manrope },
    bg: '#140E0B',
    surface: '#1E1612',
    surface2: '#2B201A',
    ink: '#F6ECDD',
    inkMuted: '#C2B09B',
    accent: '#F0B44C',
    accentInk: '#1A0F08',
    accent2: '#E8664A',
    success: '#9BD29A',
    warning: '#F5C46B',
    danger: '#FF8A7A',
    glow: '#F0B44C',
  },
  {
    id: 'brass-dusk',
    name: 'Brass at Dusk',
    mood: 'An evening kitchen lit by a single warm lamp.',
    scheme: 'dark',
    source: 'Codex',
    fonts: { display: F.newsreader, body: F.dmSans },
    bg: '#191E1B',
    surface: '#222B26',
    surface2: '#303B33',
    ink: '#FCF3DE',
    inkMuted: '#C1C8BC',
    accent: '#F2BE64',
    accentInk: '#191E1B',
    accent2: '#94C8AC',
    success: '#9CD8A6',
    warning: '#FFD793',
    danger: '#FFA49B',
    glow: '#F2BE64',
  },
  {
    id: 'mango-leaf',
    name: 'Mango Leaf',
    mood: 'Fresh, botanical, quietly reassuring.',
    scheme: 'light',
    source: 'Codex',
    fonts: { display: F.lora, body: F.atkinson },
    bg: '#F2F6E9',
    surface: '#FDFEF9',
    surface2: '#E2EBD5',
    ink: '#192E23',
    inkMuted: '#4E6353',
    accent: '#225B42',
    accentInk: '#FFFFFF',
    accent2: '#A24624',
    success: '#326344',
    warning: '#835009',
    danger: '#AA3038',
    glow: '#B8D27A',
  },
  {
    id: 'indigo-cotton',
    name: 'Indigo Cotton',
    mood: 'An heirloom textile translated into editorial design.',
    scheme: 'light',
    source: 'Codex',
    fonts: { display: F.literata, body: F.inter },
    bg: '#F3F5FC',
    surface: '#FFFFFF',
    surface2: '#E2E7F4',
    ink: '#172242',
    inkMuted: '#50607C',
    accent: '#303F85',
    accentInk: '#FFFFFF',
    accent2: '#A5453F',
    success: '#21664D',
    warning: '#83520D',
    danger: '#AC2539',
    glow: '#8EA2F0',
  },
  {
    id: 'kokum-velvet',
    name: 'Kokum Velvet',
    mood: 'Intimate, cinematic, almost a family documentary.',
    scheme: 'dark',
    source: 'Codex',
    fonts: { display: F.dmSerif, body: F.manrope },
    bg: '#24131F',
    surface: '#321D2C',
    surface2: '#45273B',
    ink: '#FFF0E9',
    inkMuted: '#D8BCCD',
    accent: '#FFA3AD',
    accentInk: '#24131F',
    accent2: '#EBC37B',
    success: '#93D8BC',
    warning: '#FFCE82',
    danger: '#FF927F',
    glow: '#FF7C8E',
  },
  {
    id: 'filter-coffee',
    name: 'Filter Coffee',
    mood: 'A well-thumbed cookbook with softened edges.',
    scheme: 'light',
    source: 'Codex',
    fonts: { display: F.fraunces, body: F.dmSans },
    bg: '#F4E7D6',
    surface: '#FFF8F0',
    surface2: '#E8D5BE',
    ink: '#312218',
    inkMuted: '#715849',
    accent: '#633B29',
    accentInk: '#FFFFFF',
    accent2: '#1C6363',
    success: '#336548',
    warning: '#82500A',
    danger: '#A32D2A',
    glow: '#C98B52',
  },
  {
    id: 'coastal-teal',
    name: 'Coastal Teal',
    mood: 'Contemporary, atmospheric, excellent for video.',
    scheme: 'dark',
    source: 'Codex',
    fonts: { display: F.alegreya, body: F.figtree },
    bg: '#0E262B',
    surface: '#15343A',
    surface2: '#20444B',
    ink: '#EBFAF6',
    inkMuted: '#B1CFCE',
    accent: '#7EDAD0',
    accentInk: '#0E262B',
    accent2: '#FFAB7F',
    success: '#A4DC97',
    warning: '#FFCC77',
    danger: '#FF9990',
    glow: '#7EDAD0',
  },
  {
    id: 'marigold',
    name: 'Marigold',
    mood: 'Optimistic, celebratory, slightly more playful.',
    scheme: 'light',
    source: 'Codex',
    fonts: { display: F.newsreader, body: F.inter },
    bg: '#FFF4CF',
    surface: '#FFFBEF',
    surface2: '#F6E5AC',
    ink: '#321D39',
    inkMuted: '#6E5662',
    accent: '#692E60',
    accentInk: '#FFFFFF',
    accent2: '#865507',
    success: '#29624A',
    warning: '#89480B',
    danger: '#A91C3B',
    glow: '#F5B325',
  },
  {
    id: 'jaadi-clay',
    name: 'Jaadi Clay',
    mood: 'Glazed pickle jar, terracotta, cotton-tied lids.',
    scheme: 'light',
    source: 'Claude',
    fonts: { display: F.playfair, body: F.dmSans },
    bg: '#F7EEE6',
    surface: '#FFFAF5',
    surface2: '#EBDACB',
    ink: '#2E1A12',
    inkMuted: '#6B5040',
    accent: '#9C3D1F',
    accentInk: '#FFFFFF',
    accent2: '#2F5D62',
    success: '#2E6A45',
    warning: '#7F5100',
    danger: '#9E1F33',
    glow: '#D9895B',
  },
  {
    id: 'banana-leaf-night',
    name: 'Banana Leaf Night',
    mood: 'A meal served on a leaf, lamplight on deep green.',
    scheme: 'dark',
    source: 'Claude',
    fonts: { display: F.instrument, body: F.figtree },
    bg: '#0D1A12',
    surface: '#14251A',
    surface2: '#1E3426',
    ink: '#EEF5E6',
    inkMuted: '#AFC2A9',
    accent: '#E9C46A',
    accentInk: '#0D1A12',
    accent2: '#F28B66',
    success: '#9DDB8A',
    warning: '#F2CF7A',
    danger: '#FF9A8A',
    glow: '#E9C46A',
  },
  {
    id: 'steel-saffron',
    name: 'Steel & Saffron',
    mood: 'Steel tiffin, saffron thread: modern and minimal.',
    scheme: 'light',
    source: 'Claude',
    fonts: { display: F.instrument, body: F.inter },
    bg: '#F4F4F2',
    surface: '#FFFFFF',
    surface2: '#E6E6E2',
    ink: '#1B1C1E',
    inkMuted: '#55585E',
    accent: '#B4400F',
    accentInk: '#FFFFFF',
    accent2: '#2B4C7E',
    success: '#1F6B45',
    warning: '#7E5300',
    danger: '#A31E2E',
    glow: '#F08A24',
  },
]

export const DEFAULT_PALETTE_ID = 'guntur-chilli'

export function getPalette(id: string | null | undefined): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID)!
}

/* ───────── WCAG helpers ───────── */

function channel(c: number) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

/** CSS custom properties for a palette. */
export function paletteVars(p: Palette): Record<string, string> {
  return {
    '--bg': p.bg,
    '--surface': p.surface,
    '--surface-2': p.surface2,
    '--ink': p.ink,
    '--ink-muted': p.inkMuted,
    '--accent': p.accent,
    '--accent-ink': p.accentInk,
    '--accent-2': p.accent2,
    '--success': p.success,
    '--warning': p.warning,
    '--danger': p.danger,
    '--glow': p.glow,
    '--font-display': p.fonts.display,
    '--font-body': p.fonts.body,
  }
}
