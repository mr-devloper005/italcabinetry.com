import Link from 'next/link'
import { ArrowUpRight, MapPin, Tag } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Marketplace'
}

function getField(post: SitePost | null | undefined, keys: string[]) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  for (const key of keys) {
    const value = content[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

/* ---------- Reference-styled marketplace listing cards ---------- */

/** Featured (hero-side) card — dark surface, big price, big media. */
export function EditorialFeatureCard({ post, href, label = 'Featured listing' }: { post: SitePost; href: string; label?: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  return (
    <Link href={href} className={`group relative block overflow-hidden ${dc.surface.dark} ${dc.motion.lift}`}>
      <div className="relative min-h-[520px] p-7 sm:p-9 lg:min-h-[600px]">
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,12,10,0.1),rgba(16,12,10,0.92))]" />
        <div className="relative z-10 flex h-full min-h-[440px] flex-col justify-end lg:min-h-[540px]">
          <span className={`${dc.type.eyebrow} ${pal.accentSoftText}`}>{label}</span>
          <h3 className="editable-display mt-5 max-w-3xl text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] text-white sm:text-[3rem] lg:text-[3.75rem]">
            {post.title}
          </h3>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-white/70">
            {getEditableExcerpt(post, 190)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {price ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-2 text-[13px] font-semibold text-[var(--slot4-on-accent)]">
                <Tag className="h-3.5 w-3.5" /> {price}
              </span>
            ) : null}
            {location ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[13px] font-medium text-white/85">
                <MapPin className="h-3.5 w-3.5" /> {location}
              </span>
            ) : null}
          </div>
          <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[var(--slot4-page-text)]">
            View listing <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/** Rail card — used for scroll rails / marquee positions. */
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getEditableCategory(post)
  const price = getField(post, ['price', 'amount'])
  return (
    <Link href={href} className={`group ${dc.layout.minRailCard} block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      <div className={`${dc.media.frame} aspect-[4/3]`}>
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--slot4-page-text)]">
          No. {String(index + 1).padStart(2, '0')}
        </span>
        {price ? (
          <span className="absolute right-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-[11px] font-semibold text-[var(--slot4-on-accent)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="p-5">
        <p className={`${dc.type.eyebrow}`}>{category}</p>
        <h3 className="editable-display mt-2.5 line-clamp-2 text-[1.25rem] font-medium leading-tight tracking-[-0.015em]">
          {post.title}
        </h3>
        <p className={`mt-2.5 line-clamp-2 text-[14px] leading-6 ${pal.mutedText}`}>
          {getEditableExcerpt(post, 130)}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--slot4-accent)]">
          View listing
          <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}

/** Compact index card — small marketplace row. */
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group block min-w-0 ${dc.surface.soft} p-5 ${dc.motion.lift}`}>
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-page-text)] text-xs font-semibold text-[var(--slot4-page-bg)]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <p className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] ${pal.accentText}`}>
            <Tag className="h-3 w-3" /> {getEditableCategory(post)}
          </p>
          <h3 className="editable-display mt-2 line-clamp-2 text-[1.125rem] font-medium leading-tight tracking-[-0.015em]">
            {post.title}
          </h3>
          <p className={`mt-2 line-clamp-2 text-[13px] leading-6 ${pal.mutedText}`}>{getEditableExcerpt(post, 100)}</p>
        </div>
      </div>
    </Link>
  )
}

/** Wide list card — landscape row for archive lists. */
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const price = getField(post, ['price', 'amount'])
  const location = getField(post, ['location', 'address', 'city'])
  return (
    <Link href={href} className={`group grid min-w-0 gap-5 overflow-hidden ${dc.surface.card} p-4 ${dc.motion.lift} sm:grid-cols-[280px_minmax(0,1fr)]`}>
      <div className={`${dc.media.frame} aspect-[4/3] sm:aspect-auto sm:min-h-[220px]`}>
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className="min-w-0 p-2 sm:py-4 sm:pr-5">
        <p className={`${dc.type.eyebrow}`}>{getEditableCategory(post)} · No. {String(index + 1).padStart(2, '0')}</p>
        <h2 className="editable-display mt-3 line-clamp-3 text-[1.75rem] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[2rem]">
          {post.title}
        </h2>
        <p className={`mt-3 line-clamp-3 text-[15px] leading-7 ${pal.mutedText}`}>{getEditableExcerpt(post, 200)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {price ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--slot4-accent)]">
              <Tag className="h-3 w-3" /> {price}
            </span>
          ) : null}
          {location ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--editable-border)] px-3 py-1 text-[12px] font-medium text-[var(--slot4-muted-text)]">
              <MapPin className="h-3 w-3" /> {location}
            </span>
          ) : null}
        </div>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-accent)]">
          Contact seller
          <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}

/** Standard marketplace card (used across home + rails + grids). */
export function ListingCard({ post, href }: { post: SitePost; href: string }) {
  const category = getEditableCategory(post)
  const price = getField(post, ['price', 'amount'])
  const location = getField(post, ['location', 'address', 'city'])
  return (
    <Link href={href} className={`group block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      <div className={`${dc.media.frame} aspect-[4/3]`}>
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        {category ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-page-text)]">
            {category}
          </span>
        ) : null}
        {price ? (
          <span className="absolute right-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-[11px] font-semibold text-[var(--slot4-on-accent)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col p-5">
        <h3 className="editable-display line-clamp-2 text-[1.125rem] font-medium leading-tight tracking-[-0.015em]">
          {post.title}
        </h3>
        <p className={`mt-2.5 line-clamp-2 text-[14px] leading-6 ${pal.mutedText}`}>
          {getEditableExcerpt(post, 120)}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--editable-border)] pt-3.5">
          <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${pal.mutedText}`}>
            {location ? <><MapPin className="h-3.5 w-3.5" /> {location}</> : <><Tag className="h-3.5 w-3.5" /> {category}</>}
          </span>
          <ArrowUpRight className="h-4 w-4 text-[var(--slot4-accent)] transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  )
}
