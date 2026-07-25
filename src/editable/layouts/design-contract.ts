import type { CSSProperties } from 'react'

/*
  Design contract — Verdentix palette + rhythm (matches
  https://verdentix.webflow.io/ tokens exactly), Manrope typography, one
  premium easing curve.

  Palette:
    --brand-primary   #2a8123  (green)
    --brand-secondary #f5f3f0  (warm off-white)
    --background      #ffffff
    --foreground      #1e1e1e

  JSX never hardcodes colors, fonts, or radii — everything reaches through
  the --slot4-* / --market-* / --tk-* tokens.
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#ffffff',
  '--slot4-page-text': '#1e1e1e',
  '--slot4-panel-bg': '#f5f3f0',
  '--slot4-surface-bg': '#ffffff',
  '--slot4-muted-text': 'color-mix(in oklab, #1e1e1e 62%, #ffffff 38%)',
  '--slot4-soft-muted-text': 'color-mix(in oklab, #1e1e1e 42%, #ffffff 58%)',
  '--slot4-accent': '#2a8123',
  '--slot4-accent-fill': '#2a8123',
  '--slot4-accent-strong': '#206619',
  '--slot4-accent-soft': 'color-mix(in oklab, #2a8123 12%, #f5f3f0 88%)',
  '--slot4-on-accent': '#ffffff',
  '--slot4-dark-bg': '#141715',
  '--slot4-dark-text': '#f5f3f0',
  '--slot4-media-bg': '#e8e5df',
  '--slot4-cream': '#f5f3f0',
  '--slot4-warm': '#f5f3f0',
  '--slot4-lavender': '#ffffff',
  '--slot4-gray': '#f0ede7',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#ffffff',
  '--editable-page-text': '#1e1e1e',
  '--editable-container': '1280px',
  '--editable-container-large': '1440px',
  '--editable-border': 'color-mix(in oklab, #1e1e1e 10%, #ffffff 90%)',
  '--editable-border-strong': 'color-mix(in oklab, #1e1e1e 22%, #ffffff 78%)',
  '--editable-nav-bg': 'rgba(255, 255, 255, 0.88)',
  '--editable-nav-text': '#1e1e1e',
  '--editable-nav-active': '#2a8123',
  '--editable-nav-active-text': '#ffffff',
  '--editable-cta-bg': '#2a8123',
  '--editable-cta-text': '#ffffff',
  '--editable-search-bg': '#ffffff',
  '--editable-footer-bg': '#141715',
  '--editable-footer-text': '#f5f3f0',
  '--editable-shadow-card': '0 12px 40px -18px rgba(30, 30, 30, 0.18)',
  '--editable-shadow-lifted': '0 30px 90px -30px rgba(30, 30, 30, 0.30)',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-accent)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-accent-soft)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  borderStrong: 'border-[var(--editable-border-strong)]',
  darkBorder: 'border-white/10',
  shadow: 'shadow-[var(--editable-shadow-card)]',
  shadowStrong: 'shadow-[var(--editable-shadow-lifted)]',
  overlay: 'bg-[linear-gradient(180deg,rgba(20,23,21,0.02),rgba(20,23,21,0.72))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-6 lg:px-8',
    sectionWide: 'mx-auto w-full max-w-[var(--editable-container-large)] px-5 sm:px-6 lg:px-10',
    sectionY: 'py-[var(--market-section-y)]',
  },
  layout: {
    safeGrid: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center',
    rail: 'flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[260px] shrink-0 snap-start sm:w-[300px]',
  },
  type: {
    eyebrow: 'text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]',
    heroTitle: 'text-[2.5rem] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[3rem] lg:text-[4rem]',
    sectionTitle: 'text-[2rem] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[2.5rem]',
    body: 'text-[1.0625rem] leading-[1.55]',
  },
  surface: {
    card: `rounded-[var(--market-radius-lg)] border ${editablePalette.border} ${editablePalette.surfaceBg} ${editablePalette.shadow}`,
    soft: `rounded-[var(--market-radius-lg)] border ${editablePalette.border} ${editablePalette.panelBg}`,
    dark: `rounded-[var(--market-radius-lg)] ${editablePalette.darkBg} ${editablePalette.darkText} ${editablePalette.shadowStrong}`,
  },
  button: {
    primary: 'market-btn market-btn--solid',
    secondary: 'market-btn market-btn--ghost',
    light: 'market-btn market-btn--light',
    accent: 'market-btn market-btn--solid',
  },
  media: {
    frame: `relative overflow-hidden rounded-[var(--market-radius-lg)] ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/5]',
  },
  motion: {
    lift: 'transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)]',
    fade: 'transition duration-500 hover:opacity-85',
  },
} as const

export const aiLayoutRules = [
  'Never hardcode colors, fonts, or radii in JSX — always reach through --slot4-* / --market-* / --tk-* tokens.',
  'Keep home structure in src/editable/sections/HomeSections.tsx so the whole home experience redesigns in one file.',
  'Wrap sections in EditableReveal for staggered scroll motion.',
  'Use postHref() for all post links so task-specific routes keep working.',
  'Enforce isUiHiddenTask() everywhere the profile task might leak into the public UI.',
  'Never add promotional/advertising slots — this build is ad-free.',
] as const
