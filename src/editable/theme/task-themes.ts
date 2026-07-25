import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Task theme — Verdentix palette (white/cream/green) + Manrope everywhere.
  Per-task copy varies (kicker/note); visual language is unified.
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const MARKET_FONT = "'Manrope', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: MARKET_FONT,
  fontBody: MARKET_FONT,
  bg: '#ffffff',
  surface: '#ffffff',
  raised: '#f5f3f0',
  text: '#1e1e1e',
  muted: 'color-mix(in oklab, #1e1e1e 62%, #ffffff 38%)',
  line: 'color-mix(in oklab, #1e1e1e 10%, #ffffff 90%)',
  accent: '#2a8123',
  accentSoft: 'color-mix(in oklab, #2a8123 12%, #f5f3f0 88%)',
  onAccent: '#ffffff',
  glow: 'rgba(42, 129, 35, 0.10)',
  radius: '20px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Journal', note: 'Field notes and buyer stories from the marketplace.' },
  listing: { ...base, kicker: 'Sellers', note: 'Independent shops and traders you can talk to directly.' },
  classified: { ...base, kicker: 'Marketplace', note: 'Fresh listings from sellers across the community.' },
  image: { ...base, kicker: 'Gallery', note: 'Photo-first browsing of what sellers are offering right now.' },
  sbm: { ...base, kicker: 'Shelves', note: 'Curated collections of listings worth coming back to.' },
  pdf: { ...base, kicker: 'Catalogue', note: 'Downloadable catalogues, price sheets, and reference guides.' },
  profile: { ...base, kicker: 'Seller', note: 'Seller identity page.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.classified
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
