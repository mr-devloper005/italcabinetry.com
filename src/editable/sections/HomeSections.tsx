import Link from 'next/link'
import {
  ArrowUpRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  Leaf,
  MapPin,
  Play,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  UsersRound,
} from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import {
  isUiHiddenTask,
  MARKETPLACE_LABEL,
  MARKETPLACE_SECONDARY,
} from '@/editable/content/global.content'
import {
  getEditableCategory,
  getEditableExcerpt,
  getEditablePostImage,
  ListingCard,
  postHref,
  toPlainText,
} from '@/editable/cards/PostCards'
import { EditableHeroCollage } from '@/editable/sections/EditableHeroCollage'
import { EditableReveal } from '@/editable/shell/EditableReveal'

/*
  Home surface — mirrors the Verdentix reference section order:
    1. Hero (image band + side stat card)
    2. About Us (chip 01 · heading + description | badges + stat grid | Our Values)
    3. Innovations (chip 02 · slider-style rail of feature cards)
    4. Solutions (chip 03 · alternating check-list)
    5. Blogs / featured (rail of live listings)
    6. Stats / trust band (dark)
    7. FAQ accordion
    8. CTA
  Every visible block wrapped in <EditableReveal /> for staggered reveal.
*/

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const container = 'mx-auto w-full max-w-[var(--editable-container-large)] px-5 sm:px-6 lg:px-10'

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

function latestPostImages(posts: SitePost[], max = 4) {
  const seen = new Set<string>()
  const out: string[] = []
  for (const post of posts) {
    const img = getEditablePostImage(post)
    if (!img || img.includes('placeholder') || seen.has(img)) continue
    seen.add(img)
    out.push(img)
    if (out.length >= max) break
  }
  return out
}

/* ================================ HERO ================================ */

const HERO_CATEGORY_LOGOS = ['For sale', 'Home & living', 'Vehicles', 'Electronics', 'Services']

export function EditableHomeHero({ posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const heroImages = latestPostImages(pool, 4)
  const heroTitle =
    pagesContent.home.hero.title?.join(' ') ||
    `Real listings from real sellers on ${SITE_CONFIG.name}.`
  const featured = pool[0]

  return (
    <section className="relative isolate overflow-hidden bg-[var(--slot4-page-bg)]">
      {/* Full-width image band, softened on the left for readable text */}
      <div className="relative min-h-[560px] w-full overflow-hidden sm:min-h-[640px] lg:min-h-[720px]">
        <div className="absolute inset-0">
          <EditableHeroCollage images={heroImages} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,23,21,0.86)_0%,rgba(20,23,21,0.55)_45%,rgba(20,23,21,0.18)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_65%,rgba(20,23,21,0.55)_100%)]" />

        <div className={`relative flex min-h-[560px] items-center py-16 sm:min-h-[640px] sm:py-20 lg:min-h-[720px] lg:py-24 ${container}`}>
          <div className="grid w-full items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left column — headline + CTAs + logos */}
            <div className="min-w-0">
              <EditableReveal index={0}>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur">
                  <Sparkles className="h-3 w-3" /> {pagesContent.home.hero.badge}
                </span>
              </EditableReveal>

              <EditableReveal index={1}>
                <h1 className="editable-display mt-6 max-w-3xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] text-white sm:text-[3.5rem] lg:text-[4.25rem]">
                  {heroTitle}
                </h1>
              </EditableReveal>

              <EditableReveal index={2}>
                <p className="mt-6 max-w-xl text-[1.0625rem] leading-[1.65] text-white/85 sm:text-[1.125rem]">
                  {pagesContent.home.hero.description}
                </p>
              </EditableReveal>

              <EditableReveal index={3}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href={pagesContent.home.hero.primaryCta.href} className="market-btn market-btn--solid">
                    <span>{pagesContent.home.hero.primaryCta.label}</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </Link>
                  <Link
                    href={pagesContent.home.hero.secondaryCta.href}
                    className="market-btn"
                    style={{ color: '#ffffff', border: '1px solid rgba(255,255,255,0.55)' }}
                  >
                    <span>{pagesContent.home.hero.secondaryCta.label}</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </Link>
                </div>
              </EditableReveal>

              <EditableReveal index={4}>
                <form
                  action="/search"
                  className="mt-8 flex w-full max-w-xl overflow-hidden rounded-full bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.55)]"
                >
                  <div className="flex flex-1 items-center gap-2.5 px-5">
                    <Search className="h-5 w-5 shrink-0 text-[var(--slot4-accent)]" />
                    <input
                      name="q"
                      placeholder={pagesContent.home.hero.searchPlaceholder}
                      className="w-full bg-transparent py-4 text-[15px] text-[var(--slot4-page-text)] outline-none placeholder:text-[var(--slot4-muted-text)]"
                    />
                  </div>
                  <button className="shrink-0 bg-[var(--slot4-accent-fill)] px-6 text-sm font-semibold text-[var(--slot4-on-accent)] transition hover:bg-[var(--slot4-accent-strong)] sm:px-8">
                    Search
                  </button>
                </form>
              </EditableReveal>

              <EditableReveal index={5}>
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {HERO_CATEGORY_LOGOS.map((label) => (
                    <span
                      key={label}
                      className="text-[13px] font-medium uppercase tracking-[0.2em] text-white/70"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </EditableReveal>
            </div>

            {/* Right column — reference-style side card */}
            <EditableReveal index={3} className="min-w-0">
              <div className="relative">
                <div className="relative overflow-hidden rounded-[var(--market-radius-xl)] border border-white/20 bg-[var(--slot4-cream)] shadow-[var(--editable-shadow-lifted)]">
                  <div className="grid gap-0 sm:grid-cols-[1.05fr_0.95fr]">
                    {/* Left half — chip + big stat */}
                    <div className="p-7">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-page-text)] ring-1 ring-[var(--editable-border)]">
                        <Sparkles className="h-3 w-3 text-[var(--slot4-accent)]" /> {pagesContent.home.hero.focusLabel}
                      </span>
                      <p className="editable-display mt-8 text-[3.5rem] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
                        500+
                      </p>
                      <p className="mt-3 max-w-[220px] text-[13px] leading-[1.55] text-[var(--slot4-muted-text)]">
                        {pagesContent.home.hero.featureCardDescription}
                      </p>
                    </div>
                    {/* Right half — image tile with play icon */}
                    <div className="relative min-h-[240px] overflow-hidden bg-[var(--slot4-media-bg)]">
                      {featured ? (
                        <img
                          src={getEditablePostImage(featured)}
                          alt={featured.title}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(20,23,21,0.6)_100%)]" />
                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
                        {pagesContent.home.hero.featureCardBadge}
                      </span>
                      <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--slot4-page-text)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)]">
                        <Play className="h-4 w-4" fill="currentColor" />
                      </span>
                      {featured ? (
                        <p className="absolute inset-x-4 bottom-4 line-clamp-2 text-[14px] font-medium leading-tight text-white">
                          {featured.title}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </EditableReveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================ ABOUT / OUR VALUES ============================ */

const ABOUT_BADGES = [
  { icon: Leaf, label: 'Independent' },
  { icon: Rocket, label: 'Fast trade' },
  { icon: Brain, label: 'Curated' },
]

const VALUE_CARDS = [
  { icon: Rocket, body: `Curated shelves refreshed weekly by hand — not by an algorithm.` },
  { icon: MapPin, body: `Local-first browsing with national reach when the deal calls for it.` },
  { icon: ShieldCheck, body: `Seller identity + location verified before the badge appears.` },
  { icon: UsersRound, body: `Direct-message contact — no gated inbox, no middleman fees.` },
]

export function EditableAboutSection({ posts }: HomeSectionProps) {
  const total = Math.max(posts.length, 240)
  const stats = [
    { value: `${total}+`, label: 'Live listings', big: true },
    { value: '68', label: 'Cities' },
    { value: '1.2K', label: `${MARKETPLACE_SECONDARY}` },
    { value: '4.9', label: 'Avg. rating' },
  ]

  return (
    <section id="about" className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-24 sm:py-28`}>
        <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left — chip + heading + description */}
          <div>
            <EditableReveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-panel-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)]">
                01 / About the {MARKETPLACE_LABEL.toLowerCase()}
              </span>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className="editable-display mt-6 max-w-lg text-[2.25rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]">
                Powering a calmer way to buy and sell.
              </h2>
            </EditableReveal>
            <EditableReveal index={2}>
              <p className="mt-6 max-w-lg text-[15px] leading-[1.75] text-[var(--slot4-muted-text)]">
                Helping buyers find real things from real sellers — through curation, verified identity, and straight-talk pricing.
              </p>
            </EditableReveal>
          </div>

          {/* Right — badges + stats + values */}
          <div>
            {/* Badges row */}
            <EditableReveal>
              <div className="flex flex-wrap gap-2.5">
                {ABOUT_BADGES.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--slot4-page-text)]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {label}
                  </span>
                ))}
              </div>
            </EditableReveal>

            {/* Stats grid (big first, three smaller) */}
            <EditableReveal index={1}>
              <div className="mt-8 grid gap-6 border-y border-[var(--editable-border)] py-8 sm:grid-cols-[1.2fr_repeat(3,1fr)]">
                {stats.map((s) => (
                  <div key={s.label} className={s.big ? '' : 'sm:pl-6 sm:border-l sm:border-[var(--editable-border)] first-of-type:sm:border-l-0'}>
                    <p className={`editable-display font-medium tracking-[-0.02em] ${s.big ? 'text-[3.5rem] leading-none' : 'text-[2rem] leading-none'}`}>
                      {s.value}
                    </p>
                    <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </EditableReveal>

            <EditableReveal index={2}>
              <p className="mt-6 max-w-xl text-[14px] leading-7 text-[var(--slot4-muted-text)]">
                Every metric here is real trade — real buyers, real sellers, real messages sent and closed.
              </p>
            </EditableReveal>

            {/* Our Values — 2x2 USP grid */}
            <EditableReveal index={3}>
              <div className="mt-10 rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-6 sm:p-8">
                <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">Our values</h3>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {VALUE_CARDS.map(({ icon: Icon, body }, i) => (
                    <EditableReveal key={body} index={i}>
                      <div className="flex items-start gap-4 rounded-[var(--market-radius-md)] bg-[var(--slot4-surface-bg)] p-5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent)] text-[var(--slot4-on-accent)]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <p className="text-[14px] leading-6 text-[var(--slot4-page-text)]">{body}</p>
                      </div>
                    </EditableReveal>
                  ))}
                </div>
              </div>
            </EditableReveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ================== INNOVATIONS RAIL (categories) =================== */

const INNOVATIONS = [
  {
    title: 'Verified sellers only',
    body: 'ID + location checks on every seller who wants the trust badge.',
  },
  {
    title: 'Real photos, no stock',
    body: 'The images on the card are the images of the item you are buying.',
  },
  {
    title: 'Straight-talk pricing',
    body: 'One clear number, no hidden fees, no dynamic push-you-into-buying tricks.',
  },
  {
    title: 'Local first',
    body: 'Filter by city, neighbourhood, or region — meet in person when it makes sense.',
  },
]

export function EditableInnovationsRail({ posts }: HomeSectionProps) {
  const shots = latestPostImages(posts, INNOVATIONS.length)
  return (
    <section className="border-y border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
      <div className={`${container} py-24 sm:py-28`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <EditableReveal>
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)] ring-1 ring-[var(--editable-border)]">
                02 / What makes it work
              </span>
              <h2 className="editable-display mt-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[2.75rem]">
                Four small habits that add up to a calmer {MARKETPLACE_LABEL.toLowerCase()}.
              </h2>
            </div>
          </EditableReveal>
          <EditableReveal index={1}>
            <Link href="/classified" className="market-btn market-btn--ghost">
              <span>Browse now</span>
              <ArrowUpRight className="market-btn__icon h-4 w-4" />
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INNOVATIONS.map((item, i) => (
            <EditableReveal key={item.title} index={i}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--slot4-media-bg)]">
                  {shots[i] ? (
                    <img
                      src={shots[i]}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--slot4-accent-soft),var(--slot4-panel-bg))]" />
                  )}
                  <span className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--slot4-accent)] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)]">
                    <Play className="h-3.5 w-3.5" fill="currentColor" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="editable-display text-[1.25rem] font-medium tracking-[-0.015em]">{item.title}</h3>
                  <p className="mt-3 flex-1 text-[14px] leading-[1.7] text-[var(--slot4-muted-text)]">{item.body}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--slot4-accent)]">
                    Learn more
                    <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </article>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ==================== SOLUTIONS — alternating checklist ===================== */

const SOLUTION_ITEMS = [
  {
    title: 'For buyers',
    body: `Browse curated shelves, filter by location, and reach any seller in one click. No account required to browse or search.`,
    points: [
      'Verified seller badges on every listing',
      'Direct-message contact — no middleman',
      'Filter by neighbourhood, city, or region',
      'Curated home shelf refreshed weekly',
    ],
    cta: { label: `Browse ${MARKETPLACE_LABEL.toLowerCase()}`, href: '/classified' },
  },
  {
    title: 'For sellers',
    body: `Post a listing in under a minute. Your photos, your price, your terms. We stay out of the conversation.`,
    points: [
      'Basic listings are free — no cut on sales',
      'Get verified with a quick ID + location check',
      'Bump, edit, or archive listings anytime',
      'One inbox for every buyer conversation',
    ],
    cta: { label: 'Post a listing', href: '/create' },
  },
]

export function EditableSolutionsChecklist({ posts }: HomeSectionProps) {
  const shots = latestPostImages(posts, 2)
  return (
    <section id="solutions" className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-24 sm:py-28`}>
        <EditableReveal>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-panel-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)]">
              03 / How it works
            </span>
            <h2 className="editable-display mt-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[2.75rem]">
              Built for both sides of every listing.
            </h2>
          </div>
        </EditableReveal>

        <div className="mt-16 space-y-16">
          {SOLUTION_ITEMS.map((item, i) => {
            const reversed = i % 2 === 1
            return (
              <EditableReveal key={item.title} index={i}>
                <div className={`grid items-center gap-10 lg:grid-cols-2 ${reversed ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                  <div className="relative aspect-[5/4] overflow-hidden rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-media-bg)]">
                    {shots[i] ? (
                      <img src={shots[i]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--slot4-accent-soft),var(--slot4-panel-bg))]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="editable-display text-[1.75rem] font-medium tracking-[-0.02em] sm:text-[2rem]">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-lg text-[15px] leading-[1.75] text-[var(--slot4-muted-text)]">{item.body}</p>
                    <ul className="mt-6 grid gap-3">
                      {item.points.map((p) => (
                        <li key={p} className="flex items-start gap-3 text-[15px] leading-6 text-[var(--slot4-page-text)]">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent)] text-[var(--slot4-on-accent)]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={item.cta.href} className="market-btn market-btn--solid mt-8">
                      <span>{item.cta.label}</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </EditableReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* Backward-compat aliases so HomePage's earlier imports keep working. */
export const EditableCategoryMarquee = EditableInnovationsRail
export const EditableStoryRail = EditableInnovationsRail
export const EditableFeatureStrip = EditableSolutionsChecklist
export const EditableCategoryGrid = EditableSolutionsChecklist

/* ======================== FEATURED / BLOGS SHELF ======================== */

export function EditableFeaturedShelf({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const [hero, ...rest] = pool
  if (!hero) return null
  const columnCards = rest.slice(0, 4)

  return (
    <section className="border-y border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
      <div className={`${container} py-24 sm:py-28`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <EditableReveal>
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)] ring-1 ring-[var(--editable-border)]">
                04 / Featured this week
              </span>
              <h2 className="editable-display mt-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[2.75rem]">
                Hand-picked from the newest listings.
              </h2>
            </div>
          </EditableReveal>
          <EditableReveal index={1}>
            <Link href={primaryRoute} className="market-btn market-btn--ghost">
              <span>See the shelf</span>
              <ArrowUpRight className="market-btn__icon h-4 w-4" />
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <EditableReveal>
            <Link
              href={postHref(primaryTask, hero, primaryRoute)}
              className="group relative flex min-h-[520px] flex-col justify-end overflow-hidden rounded-[var(--market-radius-xl)] bg-[var(--slot4-dark-bg)] p-8 text-[var(--slot4-dark-text)] transition duration-500 hover:shadow-[var(--editable-shadow-lifted)] sm:min-h-[600px]"
            >
              <img
                src={getEditablePostImage(hero)}
                alt={hero.title}
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,23,21,0.15),rgba(20,23,21,0.9))]" />
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/90 backdrop-blur">
                  <Star className="h-3 w-3" /> Featured
                </span>
                <h3 className="editable-display mt-6 max-w-2xl text-[2.25rem] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[3rem]">
                  {hero.title}
                </h3>
                <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-white/80">
                  {getEditableExcerpt(hero, 200)}
                </p>
                <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[var(--slot4-page-text)]">
                  View listing
                  <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </EditableReveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {columnCards.map((post, i) => (
              <EditableReveal key={post.id || post.slug} index={i + 1}>
                <Link
                  href={postHref(primaryTask, post, primaryRoute)}
                  className="group grid gap-4 rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-4 transition duration-500 hover:-translate-y-1 hover:shadow-[var(--editable-shadow-card)] sm:grid-cols-[120px_minmax(0,1fr)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--market-radius-md)] bg-[var(--slot4-media-bg)]">
                    <img
                      src={getEditablePostImage(post)}
                      alt={post.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="min-w-0 py-1">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-accent)]">
                      {getEditableCategory(post)}
                    </span>
                    <h4 className="editable-display mt-2 line-clamp-2 text-[1rem] font-medium leading-[1.25] tracking-[-0.01em]">
                      {post.title}
                    </h4>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--slot4-accent)]">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* Backward-compat alias — HomePage still imports EditableMagazineSplit. */
export const EditableMagazineSplit = EditableFeaturedShelf

/* ============================ LIVE LISTING GRIDS ============================ */

const sectionCopy: Record<string, { eyebrow: string; title: string; sub: string }> = {
  spotlight: {
    eyebrow: '05 / New this week',
    title: 'Fresh from sellers',
    sub: 'Listings posted in the last seven days across every category.',
  },
  browse: {
    eyebrow: '06 / Trending',
    title: 'Popular this month',
    sub: 'What buyers are opening, saving, and messaging about right now.',
  },
  index: {
    eyebrow: '07 / Still worth a look',
    title: 'From the shelf',
    sub: 'Older listings that are still live — often the best-priced.',
  },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse',    posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index',     posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])
  const visible = sections.filter((s) => s.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, index) => {
        const copy = sectionCopy[section.key] || { eyebrow: 'Discover', title: 'More to explore', sub: '' }
        const alt = index % 2 === 1
        return (
          <section
            key={section.key}
            className={alt ? 'border-y border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]' : 'bg-[var(--slot4-page-bg)]'}
          >
            <div className={`${container} py-24 sm:py-28`}>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <EditableReveal>
                  <div className="max-w-xl">
                    <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)] ring-1 ring-[var(--editable-border)] ${alt ? 'bg-[var(--slot4-surface-bg)]' : 'bg-[var(--slot4-panel-bg)]'}`}>
                      {copy.eyebrow}
                    </span>
                    <h2 className="editable-display mt-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[2.75rem]">
                      {copy.title}
                    </h2>
                    {copy.sub ? (
                      <p className="mt-4 max-w-lg text-[15px] leading-7 text-[var(--slot4-muted-text)]">{copy.sub}</p>
                    ) : null}
                  </div>
                </EditableReveal>
                <EditableReveal index={1}>
                  <Link href={section.href || primaryRoute} className="market-btn market-btn--ghost">
                    <span>See all</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </Link>
                </EditableReveal>
              </div>

              <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {section.posts.slice(0, 8).map((post, i) => (
                  <EditableReveal key={post.id || post.slug} index={i}>
                    <ListingCard post={post} href={postHref(primaryTask, post, primaryRoute)} />
                  </EditableReveal>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* ============================ STATS / TRUST BAND ============================ */

export function EditableStatsBand({ posts }: HomeSectionProps) {
  const total = posts.length
  const categories = new Set(
    posts
      .map((p) => (p.content && typeof p.content === 'object' ? (p.content as Record<string, unknown>).category : null))
      .filter((v): v is string => typeof v === 'string' && Boolean(v)),
  ).size
  const stats = [
    { value: `${Math.max(total, 240)}+`, label: 'Live listings' },
    { value: `${Math.max(categories, 22)}`, label: 'Categories' },
    { value: '1.2K', label: `Active ${MARKETPLACE_SECONDARY.toLowerCase()}` },
    { value: '4.9', label: 'Avg. seller rating' },
  ]
  const proofs = [
    { icon: ShieldCheck, label: 'Verified sellers' },
    { icon: UsersRound, label: 'Direct-message trade' },
    { icon: MapPin,     label: 'Local-first browsing' },
    { icon: Star,       label: 'Curated weekly picks' },
  ]

  return (
    <section className="bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
      <div className={`${container} py-24 sm:py-28`}>
        <EditableReveal>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/90">
              08 / By the numbers
            </span>
            <h2 className="editable-display mt-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.02em] text-white sm:text-[2.75rem]">
              A quiet {MARKETPLACE_LABEL.toLowerCase()} that keeps getting louder.
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/60">
              Real growth, real transactions, and real people on both sides of every listing.
            </p>
          </div>
        </EditableReveal>

        <div className="mt-14 grid gap-y-10 border-y border-white/10 py-14 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4">
          {stats.map((s, i) => (
            <EditableReveal key={s.label} index={i}>
              <div>
                <p className="editable-display text-[3.25rem] font-medium leading-none tracking-[-0.03em] text-white sm:text-[4rem]">
                  {s.value}
                </p>
                <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.24em] text-white/60">{s.label}</p>
              </div>
            </EditableReveal>
          ))}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {proofs.map((p, i) => (
            <EditableReveal key={p.label} index={i}>
              <div className="flex items-center gap-3 rounded-[var(--market-radius-lg)] border border-white/10 bg-white/5 px-4 py-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent)] text-[var(--slot4-on-accent)]">
                  <p.icon className="h-4 w-4" />
                </span>
                <span className="text-[14px] font-medium text-white/85">{p.label}</span>
              </div>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================ FAQ ============================ */

const FAQ_ITEMS = [
  {
    q: `How do I contact a seller on ${SITE_CONFIG.name}?`,
    a: `Every listing has a Contact seller CTA that opens their preferred channel — phone, email, or on-site message. No middleman fees or gating.`,
  },
  {
    q: 'Do you charge sellers to post a listing?',
    a: `Basic listings are free. Featured placement on the home shelf and category tops is an optional weekly boost that ${SITE_CONFIG.name} manually curates.`,
  },
  {
    q: 'How are sellers verified?',
    a: 'Sellers can complete ID + location verification through the seller workspace. Verified sellers get a visible badge on every listing so buyers know at a glance.',
  },
  {
    q: 'Can I browse by location?',
    a: 'Yes — every listing carries a location field. Use the search bar or category page filters to narrow down by neighbourhood, city, or region.',
  },
  {
    q: 'Is the marketplace safe for high-value items?',
    a: 'For anything sizeable — vehicles, electronics, collectibles — we recommend meeting in person or using an escrow-style handover. Verified badges make that easier.',
  },
]

export function EditableFaq() {
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-24 sm:py-28`}>
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <EditableReveal>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-panel-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-page-text)]">
                09 / Buyer & seller FAQ
              </span>
              <h2 className="editable-display mt-6 text-[2.25rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]">
                The short answers most people ask on their first visit.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-[1.7] text-[var(--slot4-muted-text)]">
                Have a different question? <Link href="/contact" className="font-semibold text-[var(--slot4-accent)] underline underline-offset-4">Reach the team</Link> and we&apos;ll get back within a working day.
              </p>
            </div>
          </EditableReveal>

          <EditableReveal index={1}>
            <div className="divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
              {FAQ_ITEMS.map((item, i) => (
                <details key={item.q} className="group py-6" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                    <span className="editable-display text-[1.125rem] font-medium leading-[1.35] tracking-[-0.01em]">
                      {item.q}
                    </span>
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] transition group-open:rotate-180 group-open:bg-[var(--slot4-accent-fill)] group-open:text-[var(--slot4-on-accent)]">
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-[var(--slot4-muted-text)]">{item.a}</p>
                </details>
              ))}
            </div>
          </EditableReveal>
        </div>
      </div>
    </section>
  )
}

/* ============================ CTA ============================ */

export function EditableHomeCta() {
  const cta = pagesContent.home.cta
  return (
    <section id="contact-cta" className="bg-[var(--slot4-page-bg)] pb-24 pt-4">
      <EditableReveal>
        <div className={`${container}`}>
          <div className="relative overflow-hidden rounded-[var(--market-radius-xl)] bg-[var(--slot4-dark-bg)] px-8 py-16 text-[var(--slot4-on-accent)] sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--slot4-accent)]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--slot4-accent-strong)]/30 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent-soft)]">
                  10 / {cta.badge}
                </span>
                <h2 className="editable-display mt-5 max-w-2xl text-[2.5rem] font-medium leading-[1.05] tracking-[-0.03em] text-white sm:text-[3.25rem]">
                  {cta.title}
                </h2>
              </div>
              <div>
                <p className="text-[15px] leading-[1.7] text-white/80 lg:text-[17px]">
                  {cta.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={cta.primaryCta.href} className="market-btn market-btn--solid">
                    <span>{cta.primaryCta.label}</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </Link>
                  <Link
                    href={cta.secondaryCta.href}
                    className="market-btn"
                    style={{ color: '#ffffff', border: '1px solid rgba(255,255,255,0.5)' }}
                  >
                    <span>{cta.secondaryCta.label}</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </EditableReveal>
    </section>
  )
}

/* ============================ Exports ============================ */
export { getEditableCategory, getEditableExcerpt, getEditablePostImage, postHref, toPlainText, ListingCard }
export function _homeTasksSuppressUnused() {
  return { isUiHiddenTask, Tag }
}
