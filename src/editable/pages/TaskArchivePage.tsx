import Link from 'next/link'
import {
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  FileText,
  Filter,
  Flame,
  Globe,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { displayTaskLabel, MARKETPLACE_LABEL } from '@/editable/content/global.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

/* ------------------------------ helpers ------------------------------- */

const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  const cover = asText(content.cover) || asText(content.banner)
  return [...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : []), ...(isUrl(cover) ? [cover] : [])].filter(Boolean).slice(0, 10)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback

const stripHtml = (value: string) =>
  value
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

const getSummary = (post: SitePost) =>
  stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

/* ============================ ROUTE + DISPATCH ============================ */

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return (
    <TaskArchiveView
      task={task}
      posts={posts}
      pagination={pagination}
      category={category}
      basePath={basePath || taskConfig?.route || `/${task}`}
    />
  )
}

export function TaskArchiveView({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const specialArchive =
    task === 'classified' ? (
      <ClassifiedArchive posts={posts} pagination={pagination} category={category} basePath={basePath} />
    ) : task === 'profile' ? (
      <ProfileArchive posts={posts} pagination={pagination} category={category} basePath={basePath} />
    ) : (
      <GenericArchive task={task} posts={posts} pagination={pagination} category={category} basePath={basePath} />
    )

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {specialArchive}
      </main>
    </EditableSiteShell>
  )
}

/* ============================ CLASSIFIED — marketplace shopping surface ============================ */

const PRICE_BUCKETS = [
  { label: 'Under $100',    value: '0-100'    },
  { label: '$100 – $500',    value: '100-500'   },
  { label: '$500 – $2K',     value: '500-2000'  },
  { label: '$2K – $10K',     value: '2000-10000' },
  { label: '$10K+',          value: '10000-'    },
]

const LOCATION_CHIPS = ['Nearby', 'Same city', 'Ships nationally', 'Pickup only']

const SAFETY_TIPS = [
  { icon: ShieldCheck, title: 'Verify before you pay',      body: 'Look for the verified seller badge and confirm identity via profile.' },
  { icon: MapPin,       title: 'Meet in a public place',     body: 'For local pickup, meet somewhere well-lit and busy. Bring a friend.' },
  { icon: MessageSquareText, title: 'Keep it on the platform', body: 'Message through the listing so we can help if anything goes sideways.' },
]

function ClassifiedArchive({
  posts,
  pagination,
  category,
  basePath,
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const page = pagination.page || 1
  const total = posts.length
  const voice = taskPageVoices.classified
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category
  const hasCat = category !== 'all'

  // Split posts into featured spread + main grid so the shopping surface feels like a store, not a wall.
  const featured = posts.slice(0, 3)
  const rest = posts.slice(3)

  return (
    <>
      {/* Ambient hero — full-bleed dark band with search + facets */}
      <header className="relative isolate overflow-hidden bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="grid h-full grid-cols-4 grid-rows-2">
            {featured.slice(0, 4).map((post, i) => (
              <div key={post.id || post.slug} className={`relative overflow-hidden ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
                <img src={getImage(post)} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(20,23,21,0.72)_0%,rgba(20,23,21,0.94)_75%)]" />

        <div className="relative mx-auto max-w-[var(--editable-container-large)] px-5 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24 lg:px-10">
          <EditableReveal>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-medium text-white/60">
              <Link href="/" className="hover:text-white">Home</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white">{MARKETPLACE_LABEL}</span>
              {hasCat ? (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="text-white/85">{categoryLabel}</span>
                </>
              ) : null}
            </nav>
          </EditableReveal>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <EditableReveal index={1}>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/90 backdrop-blur">
                  <Store className="h-3 w-3" /> {voice.eyebrow}
                </span>
              </EditableReveal>
              <EditableReveal index={2}>
                <h1 className="editable-display mt-6 max-w-3xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4.25rem]">
                  {hasCat ? `${categoryLabel} — live listings.` : voice.headline}
                </h1>
              </EditableReveal>
              <EditableReveal index={3}>
                <p className="mt-5 max-w-xl text-[1.0625rem] leading-[1.65] text-white/80 sm:text-[1.125rem]">
                  {voice.description}
                </p>
              </EditableReveal>
              <EditableReveal index={4}>
                <div className="mt-8 flex flex-wrap items-center gap-4 text-[13px] text-white/70">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5">
                    <Flame className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> <span className="font-semibold text-white">{total}</span> live
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5">
                    <BadgeCheck className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Verified sellers
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5">
                    <MessageSquareText className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Direct-message contact
                  </span>
                </div>
              </EditableReveal>
            </div>

            {/* Search + inline facets */}
            <EditableReveal index={2}>
              <form
                action={basePath}
                className="rounded-[var(--market-radius-xl)] border border-white/15 bg-white/8 p-4 backdrop-blur sm:p-5"
              >
                <label className="flex items-center gap-3 rounded-full bg-white/95 px-4 py-3 text-[var(--slot4-page-text)]">
                  <Search className="h-4 w-4 text-[var(--tk-accent)]" />
                  <input
                    name="q"
                    placeholder={`Search ${MARKETPLACE_LABEL.toLowerCase()}…`}
                    className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                  />
                  <button className="rounded-full bg-[var(--tk-accent)] px-4 py-1.5 text-[12px] font-semibold text-[var(--tk-on-accent)]">
                    Go
                  </button>
                </label>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="relative">
                    <select
                      name="category"
                      defaultValue={category}
                      className="h-10 w-full appearance-none rounded-full bg-white/95 pl-4 pr-9 text-[13px] font-medium text-[var(--slot4-page-text)] outline-none"
                      aria-label={voice.filterLabel}
                    >
                      <option value="all">All categories</option>
                      {CATEGORY_OPTIONS.map((item) => (
                        <option key={item.slug} value={item.slug}>{item.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                  </div>
                  <div className="relative">
                    <select
                      name="sort"
                      defaultValue="new"
                      className="h-10 w-full appearance-none rounded-full bg-white/95 pl-4 pr-9 text-[13px] font-medium text-[var(--slot4-page-text)] outline-none"
                      aria-label="Sort"
                    >
                      <option value="new">Newest first</option>
                      <option value="price-asc">Price · low to high</option>
                      <option value="price-desc">Price · high to low</option>
                      <option value="popular">Most contacted</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                  </div>
                </div>
                <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.22em] text-white/60">
                  {total} {total === 1 ? 'listing' : 'listings'} · {categoryLabel}
                </p>
              </form>
            </EditableReveal>
          </div>
        </div>
      </header>

      {/* Category pills band */}
      <div className="border-b border-[var(--tk-line)] bg-[var(--tk-surface)]">
        <div className="mx-auto max-w-[var(--editable-container-large)] px-5 py-5 sm:px-6 lg:px-10">
          <EditableReveal>
            <div className="-mx-1 flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <Link
                href={basePath}
                className={`shrink-0 snap-start rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                  category === 'all'
                    ? 'border-[var(--tk-text)] bg-[var(--tk-text)] text-[var(--tk-bg)]'
                    : 'border-[var(--tk-line)] bg-[var(--tk-bg)] text-[var(--tk-text)] hover:border-[var(--tk-accent)]'
                }`}
              >
                All
              </Link>
              {CATEGORY_OPTIONS.slice(0, 14).map((cat) => {
                const active = cat.slug === category
                return (
                  <Link
                    key={cat.slug}
                    href={`${basePath}?category=${cat.slug}`}
                    className={`shrink-0 snap-start rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                      active
                        ? 'border-[var(--tk-text)] bg-[var(--tk-text)] text-[var(--tk-bg)]'
                        : 'border-[var(--tk-line)] bg-[var(--tk-bg)] text-[var(--tk-text)] hover:border-[var(--tk-accent)]'
                    }`}
                  >
                    {cat.name}
                  </Link>
                )
              })}
            </div>
          </EditableReveal>
        </div>
      </div>

      {/* Main grid — sticky sidebar + varied cards */}
      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Sticky sidebar — refine form (GET-submits to basePath) */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <EditableReveal>
              <form action={basePath} method="get" className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-5">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-accent)]">
                  <Filter className="h-3.5 w-3.5" /> Refine
                </p>

                <input type="hidden" name="category" value={category} />

                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Price</p>
                <div className="mt-3 space-y-1.5 text-[12px] text-[var(--tk-text)]">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="price" value="" defaultChecked className="h-3.5 w-3.5 accent-[var(--tk-accent)]" />
                    Any price
                  </label>
                  {PRICE_BUCKETS.map((b) => (
                    <label key={b.value} className="flex items-center gap-2">
                      <input type="radio" name="price" value={b.value} className="h-3.5 w-3.5 accent-[var(--tk-accent)]" />
                      {b.label}
                    </label>
                  ))}
                </div>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Location</p>
                <div className="mt-3 space-y-1.5 text-[12px] text-[var(--tk-text)]">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="location" value="" defaultChecked className="h-3.5 w-3.5 accent-[var(--tk-accent)]" />
                    Anywhere
                  </label>
                  {LOCATION_CHIPS.map((chip) => (
                    <label key={chip} className="flex items-center gap-2">
                      <input type="radio" name="location" value={chip.toLowerCase().replace(/\s+/g, '-')} className="h-3.5 w-3.5 accent-[var(--tk-accent)]" />
                      {chip}
                    </label>
                  ))}
                </div>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Seller</p>
                <div className="mt-3 space-y-2 text-[13px] text-[var(--tk-text)]">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="verified" value="1" className="h-3.5 w-3.5 accent-[var(--tk-accent)]" /> Verified only
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="shipping" value="1" className="h-3.5 w-3.5 accent-[var(--tk-accent)]" /> Ships nationally
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="photos" value="1" className="h-3.5 w-3.5 accent-[var(--tk-accent)]" /> With photos
                  </label>
                </div>

                <button type="submit" className="market-btn market-btn--solid mt-6 w-full justify-center !py-2 !text-[13px]">
                  <span>Apply filters</span>
                </button>
                <Link href={basePath} className="mt-2 block text-center text-[11px] font-medium text-[var(--tk-muted)] transition hover:text-[var(--tk-accent)]">
                  Clear all
                </Link>
              </form>
            </EditableReveal>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            {posts.length ? (
              <>
                {/* Featured spread */}
                {featured.length ? (
                  <div className="grid gap-5 sm:grid-cols-3">
                    {featured.map((post, i) => (
                      <EditableReveal key={post.id || post.slug} index={i}>
                        <ShoppingCard post={post} href={`${basePath}/${post.slug}`} large={i === 0} />
                      </EditableReveal>
                    ))}
                  </div>
                ) : null}

                {/* Inline safety strip */}
                <EditableReveal index={featured.length}>
                  <div className="my-10 grid gap-4 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6 sm:grid-cols-3 sm:p-7">
                    {SAFETY_TIPS.map(({ icon: Icon, title, body }) => (
                      <div key={title} className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-[13px] font-semibold">{title}</p>
                          <p className="mt-1 text-[12px] leading-5 text-[var(--tk-muted)]">{body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </EditableReveal>

                {/* Main grid */}
                {rest.length ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {rest.map((post, i) => (
                      <EditableReveal key={post.id || post.slug} index={i}>
                        <ShoppingCard post={post} href={`${basePath}/${post.slug}`} />
                      </EditableReveal>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="mx-auto max-w-xl rounded-[var(--tk-radius)] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-8 py-16 text-center">
                <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
                <h2 className="editable-display mt-5 text-2xl font-medium tracking-[-0.02em]">
                  Nothing on this shelf yet
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--tk-muted)]">
                  Try a broader category or clear the filters. New listings drop through the day.
                </p>
                <Link href={basePath} className="market-btn market-btn--solid mt-6">
                  <span>See everything</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </Link>
              </div>
            )}

            {posts.length ? (
              <nav className="mt-14 flex items-center justify-between gap-3 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-3 text-sm">
                {pagination.hasPrevPage ? (
                  <Link
                    href={pageHref(basePath, category, page - 1)}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-medium transition hover:bg-[var(--tk-raised)]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 font-medium text-[var(--tk-muted)]">
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </span>
                )}
                <span className="text-[13px] font-semibold text-[var(--tk-muted)]">
                  Page <span className="text-[var(--tk-text)]">{page}</span> of {pagination.totalPages || 1}
                </span>
                {pagination.hasNextPage ? (
                  <Link
                    href={pageHref(basePath, category, page + 1)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent)] px-4 py-2 font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 font-medium text-[var(--tk-muted)]">
                    Next <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </>
  )
}

function ShoppingCard({ post, href, large = false }: { post: SitePost; href: string; large?: boolean }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  const image = getImage(post)
  const category = getCategory(post, MARKETPLACE_LABEL)

  if (large) {
    return (
      <Link
        href={href}
        className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[var(--tk-radius)] bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)] transition duration-500 hover:shadow-[var(--editable-shadow-lifted)] sm:col-span-2 sm:min-h-[480px]"
      >
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(20,23,21,0.92))]" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
              Featured
            </span>
            <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur">
              {category}
            </span>
          </div>
          <h3 className="editable-display mt-4 line-clamp-2 text-[1.75rem] font-medium leading-[1.1] tracking-[-0.02em] text-white sm:text-[2.25rem]">
            {post.title}
          </h3>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {price ? (
              <span className="editable-display text-[2rem] font-medium tracking-[-0.02em] text-white">{price}</span>
            ) : (
              <span className="editable-display text-[1.5rem] font-medium tracking-[-0.02em] text-white">Open offer</span>
            )}
            {location ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur">
                <MapPin className="h-3 w-3" /> {location}
              </span>
            ) : null}
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[var(--slot4-page-text)]">
            View listing <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1.5 hover:border-[var(--tk-text)] hover:shadow-[var(--editable-shadow-lifted)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--tk-raised)]">
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-text)] backdrop-blur">
          {category}
        </span>
        {price ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-[var(--tk-accent)] px-3 py-1.5 text-[13px] font-semibold text-[var(--tk-on-accent)]">
            {price}
          </span>
        ) : null}
        {condition ? (
          <span className="absolute bottom-3 right-3 rounded-full bg-[var(--tk-text)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--tk-bg)]">
            {condition}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="editable-display line-clamp-2 text-[1.125rem] font-medium leading-[1.25] tracking-[-0.015em]">
          {post.title}
        </h3>
        <p className="mt-2.5 line-clamp-2 text-[13px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--tk-line)] pt-3.5 text-xs font-medium text-[var(--tk-muted)]">
          <span className="inline-flex items-center gap-1.5">
            {location ? (
              <><MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}</>
            ) : (
              <><Tag className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {category}</>
            )}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--tk-accent)]">
            View <ArrowUpRight className="h-3.5 w-3.5 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ============================ PROFILE — directory landing (hidden from public UI, direct URL only) ============================ */

const SPECIALTY_CHIPS = [
  'All specialties', 'Home goods', 'Electronics', 'Vehicles', 'Fashion',
  'Collectibles', 'Services', 'Vintage', 'Handmade', 'Trade-in',
]

const REGION_CHIPS = ['Any region', 'North America', 'Europe', 'Asia', 'Africa', 'Oceania', 'South America']

function ProfileArchive({
  posts,
  pagination,
  basePath,
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const total = posts.length
  const page = pagination.page || 1
  const [featured, ...rest] = posts

  return (
    <>
      {/* Directory hero */}
      <header className="relative border-b border-[var(--tk-line)] bg-[var(--tk-raised)]">
        <div className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
          <EditableReveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-surface)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)] ring-1 ring-[var(--tk-line)]">
              <UsersRound className="h-3 w-3" /> Seller directory
            </span>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className="editable-display mt-6 max-w-4xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4.5rem]">
              Meet the people behind the listings.
            </h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-6 max-w-2xl text-[1.0625rem] leading-[1.7] text-[var(--tk-muted)] sm:text-[1.125rem]">
              Every listing on the shelf traces back to a real person or shop. Browse the people, see their specialties, and reach out directly.
            </p>
          </EditableReveal>

          <EditableReveal index={3}>
            <div className="mt-10 grid gap-3 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center sm:gap-2">
              <label className="flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-bg)] px-4 py-2.5">
                <Search className="h-4 w-4 text-[var(--tk-accent)]" />
                <input placeholder="Search sellers by name or handle…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--tk-muted)]" />
              </label>
              <div className="relative">
                <select className="h-10 w-full appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-bg)] pl-4 pr-9 text-[13px] font-medium text-[var(--tk-text)] outline-none">
                  {SPECIALTY_CHIPS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
              </div>
              <div className="relative">
                <select className="h-10 w-full appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-bg)] pl-4 pr-9 text-[13px] font-medium text-[var(--tk-text)] outline-none">
                  {REGION_CHIPS.map((r) => <option key={r}>{r}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
              </div>
              <button className="market-btn market-btn--solid !py-2 !text-[13px] sm:justify-self-end">
                <span>Find</span>
              </button>
            </div>
          </EditableReveal>

          <EditableReveal index={4}>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[var(--tk-muted)]">
              <span className="inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {total} sellers found</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Identity + location verified</span>
              <span className="inline-flex items-center gap-1.5"><Compass className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Reach across regions</span>
            </div>
          </EditableReveal>
        </div>
      </header>

      {/* Directory body */}
      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-24 lg:px-10">
        {/* Featured seller banner */}
        {featured ? (
          <EditableReveal>
            <div className="mb-14 overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="relative min-h-[280px] overflow-hidden bg-[var(--tk-raised)]">
                  {getImages(featured)[1] || getImages(featured)[0] ? (
                    <img src={getImages(featured)[1] || getImages(featured)[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--tk-accent-soft),var(--tk-raised))]" />
                  )}
                </div>
                <div className="p-8 sm:p-10 lg:p-12">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent-soft)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-accent)]">
                    <Sparkles className="h-3 w-3" /> Featured seller
                  </span>
                  <h2 className="editable-display mt-5 text-[2rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[2.5rem]">
                    {featured.title}
                  </h2>
                  {getField(featured, ['role', 'company', 'designation']) ? (
                    <p className="mt-2 text-[14px] font-medium uppercase tracking-[0.14em] text-[var(--tk-accent)]">
                      {getField(featured, ['role', 'company', 'designation'])}
                    </p>
                  ) : null}
                  <p className="mt-5 line-clamp-3 text-[15px] leading-[1.75] text-[var(--tk-muted)]">
                    {getSummary(featured)}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={`${basePath}/${featured.slug}`} className="market-btn market-btn--solid">
                      <span>Open profile</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                    {getField(featured, ['website', 'url']) ? (
                      <a
                        href={getField(featured, ['website', 'url'])}
                        target="_blank"
                        rel="noreferrer"
                        className="market-btn market-btn--ghost"
                      >
                        <Globe className="h-4 w-4" /> <span>{cleanDomain(getField(featured, ['website', 'url']))}</span>
                        <ArrowUpRight className="market-btn__icon h-4 w-4" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </EditableReveal>
        ) : null}

        {/* Seller card grid */}
        {rest.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rest.map((post, i) => (
              <EditableReveal key={post.id || post.slug} index={i}>
                <DirectoryCard post={post} href={`${basePath}/${post.slug}`} />
              </EditableReveal>
            ))}
          </div>
        ) : posts.length ? null : (
          <div className="mx-auto max-w-xl rounded-[var(--tk-radius)] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-8 py-16 text-center">
            <UserRound className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
            <h2 className="editable-display mt-5 text-2xl font-medium tracking-[-0.02em]">
              No sellers match your filters
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--tk-muted)]">
              Clear the specialty or region filter, or check back after new sellers join.
            </p>
          </div>
        )}

        {posts.length ? (
          <nav className="mt-14 flex items-center justify-between gap-3 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-3 text-sm">
            {pagination.hasPrevPage ? (
              <Link
                href={pageHref(basePath, 'all', page - 1)}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-medium transition hover:bg-[var(--tk-raised)]"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 font-medium text-[var(--tk-muted)]">
                <ChevronLeft className="h-4 w-4" /> Previous
              </span>
            )}
            <span className="text-[13px] font-semibold text-[var(--tk-muted)]">
              Page <span className="text-[var(--tk-text)]">{page}</span> of {pagination.totalPages || 1}
            </span>
            {pagination.hasNextPage ? (
              <Link
                href={pageHref(basePath, 'all', page + 1)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent)] px-4 py-2 font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 font-medium text-[var(--tk-muted)]">
                Next <ChevronRight className="h-4 w-4" />
              </span>
            )}
          </nav>
        ) : null}
      </section>
    </>
  )
}

function DirectoryCard({ post, href }: { post: SitePost; href: string }) {
  const images = getImages(post)
  const avatar = images[0]
  const cover = images[1] || images[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const initials = (post.title || '?')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1.5 hover:border-[var(--tk-text)] hover:shadow-[var(--editable-shadow-lifted)]"
    >
      <div className="relative h-24 overflow-hidden bg-[var(--tk-raised)]">
        {cover ? (
          <img src={cover} alt="" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.06]" />
        ) : (
          <div className="h-full w-full bg-[linear-gradient(135deg,var(--tk-accent-soft),var(--tk-raised))]" />
        )}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-accent)] backdrop-blur">
          <BadgeCheck className="h-3 w-3" /> Verified
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="-mt-10 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--tk-surface)] bg-[var(--tk-raised)]">
          {avatar ? (
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="editable-display text-sm font-medium tracking-[-0.02em] text-[var(--tk-muted)]">
              {initials || <UserRound className="h-5 w-5" />}
            </span>
          )}
        </div>
        <h3 className="editable-display mt-4 line-clamp-1 text-[1.125rem] font-medium tracking-[-0.015em]">{post.title}</h3>
        {role ? <p className="mt-1 line-clamp-1 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--tk-accent)]">{role}</p> : null}
        <p className="mt-3 line-clamp-2 flex-1 text-[13px] leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--tk-line)] pt-3 text-[11px] font-medium text-[var(--tk-muted)]">
          {website ? (
            <span className="inline-flex items-center gap-1.5 truncate">
              <Globe className="h-3 w-3 text-[var(--tk-accent)]" /> {cleanDomain(website)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-[var(--tk-accent)]" /> Seller</span>
          )}
          <span className="inline-flex items-center gap-1 text-[var(--tk-accent)]">
            Open <ArrowUpRight className="h-3.5 w-3.5 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ============================ Generic archive (article/listing/image/sbm/pdf) ============================ */

const genericGrid: Record<TaskKey, string> = {
  article: 'grid gap-7 md:grid-cols-2 xl:grid-cols-3',
  listing: 'grid gap-5 lg:grid-cols-2',
  classified: 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3',
  image: 'columns-1 gap-5 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

function GenericArchive({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const rawLabel = taskConfig?.label || task
  const label = displayTaskLabel(task, rawLabel)
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <>
      <header className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(60%_60%_at_50%_0%,var(--tk-glow),transparent_72%)]" />
        <div className="relative mx-auto max-w-[var(--editable-container-large)] px-5 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-10">
          <EditableReveal>
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--tk-accent)]">
              <span>{theme.kicker}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--tk-accent)] opacity-50" />
              <span className="text-[var(--tk-muted)]">{label}</span>
            </div>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className="editable-display mt-7 max-w-3xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.25rem] lg:text-[4rem]">
              {voice?.headline || `Browse the ${label.toLowerCase()}.`}
            </h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-6 max-w-2xl text-[1.0625rem] leading-[1.65] text-[var(--tk-muted)] sm:text-[1.125rem]">
              {voice?.description || theme.note}
            </p>
          </EditableReveal>

          <EditableReveal index={3}>
            <div className="mt-12 flex flex-col gap-4 border-t border-[var(--tk-line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[var(--tk-muted)]">
                <span className="font-semibold text-[var(--tk-text)]">{posts.length}</span> · {categoryLabel}
              </p>
              <form action={basePath} className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    name="category"
                    defaultValue={category}
                    className="h-11 appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] pl-4 pr-10 text-sm font-medium text-[var(--tk-text)] outline-none transition focus:border-[var(--tk-accent)]"
                    aria-label={voice?.filterLabel || 'Filter category'}
                  >
                    <option value="all">All categories</option>
                    {CATEGORY_OPTIONS.map((item) => (
                      <option key={item.slug} value={item.slug}>{item.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
                </div>
                <button className="inline-flex h-11 items-center rounded-full bg-[var(--tk-accent)] px-5 text-sm font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95">Apply</button>
              </form>
            </div>
          </EditableReveal>
        </div>
      </header>

      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 pb-24 pt-8 sm:px-6 lg:px-10">
        {posts.length ? (
          <div className={genericGrid[task]}>
            {posts.map((post, index) => (
              <EditableReveal key={post.id || post.slug} index={index}>
                <GenericCard task={task} post={post} href={`${basePath}/${post.slug}`} index={index} />
              </EditableReveal>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-[var(--tk-radius)] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-8 py-16 text-center">
            <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
            <h2 className="editable-display mt-5 text-2xl font-medium tracking-[-0.02em]">Nothing on the shelf yet</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--tk-muted)]">
              Try another category, or check back after new {label.toLowerCase()} are posted.
            </p>
          </div>
        )}

        {posts.length ? (
          <nav className="mt-16 flex items-center justify-center gap-3 text-sm">
            {pagination.hasPrevPage ? (
              <Link href={pageHref(basePath, category, page - 1)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] px-5 py-2.5 font-medium transition hover:border-[var(--tk-accent)]">
                <ChevronLeft className="h-4 w-4" /> Previous
              </Link>
            ) : null}
            <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-2.5 font-medium text-[var(--tk-muted)]">
              Page {page} of {pagination.totalPages || 1}
            </span>
            {pagination.hasNextPage ? (
              <Link href={pageHref(basePath, category, page + 1)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] px-5 py-2.5 font-medium transition hover:border-[var(--tk-accent)]">
                Next <ChevronRight className="h-4 w-4" />
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  )
}

function GenericCard({ task, post, href, index }: { task: TaskKey; post: SitePost; href: string; index: number }) {
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Journal')
  return (
    <Link href={href} className="group block overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)]">
      <div className="aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className="p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-accent)]">
          <span>{category}</span>
          <span className="text-[var(--tk-muted)]">· No. {String(index + 1).padStart(2, '0')}</span>
        </div>
        <h2 className="editable-display mt-3 text-2xl font-medium leading-snug tracking-[-0.02em]">{post.title}</h2>
        <p className="mt-3 line-clamp-2 text-[15px] leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tk-accent)]">
          Read note <ArrowUpRight className="h-4 w-4 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className="group flex items-center gap-5 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-5 transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)] sm:p-6">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--market-radius-md)] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <BriefcaseBusiness className="h-9 w-9 text-[var(--tk-muted)]" />}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="editable-display truncate text-xl font-medium tracking-[-0.015em]">{post.title}</h2>
        <p className="mt-2 line-clamp-1 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[var(--tk-muted)]">
          {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1.5">{phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {cleanDomain(website)}</span> : null}
        </div>
      </div>
      <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--tk-muted)] transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--tk-accent)]" />
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group mb-5 block break-inside-avoid overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(20,23,21,0.78))] opacity-80 transition group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h2 className="editable-display line-clamp-2 text-lg font-medium leading-snug tracking-[-0.015em] text-white">{post.title}</h2>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-white/70">View listing <ArrowUpRight className="h-3.5 w-3.5" /></span>
        </div>
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className="group flex gap-4 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Shelf · {String(index + 1).padStart(2, '0')}</span>
        <h2 className="editable-display mt-1.5 text-lg font-medium leading-snug tracking-[-0.015em]">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        {website ? <p className="mt-3 truncate text-xs font-medium text-[var(--tk-accent)]">{cleanDomain(website)}</p> : null}
      </div>
    </Link>
  )
}

function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const category = getCategory(post, 'Catalogue')
  return (
    <Link href={href} className="group flex flex-col rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]"><FileText className="h-6 w-6" /></div>
        <span className="rounded-full border border-[var(--tk-line)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tk-muted)]">{category}</span>
      </div>
      <h2 className="editable-display mt-6 text-xl font-medium leading-snug tracking-[-0.015em]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--tk-accent)]">Open document <Download className="h-4 w-4" /></span>
    </Link>
  )
}
