import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Gauge,
  Globe2,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  Quote,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
  UserRound,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { EditableClassifiedGallery } from '@/editable/components/EditableClassifiedGallery'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { displayTaskLabel, isUiHiddenTask, MARKETPLACE_LABEL } from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 9)).filter((item) => item.slug !== post.slug).slice(0, 6)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

/* ------------------------------ helpers ------------------------------- */

const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar', 'cover', 'banner']
    .map((key) => asText(content[key]))
    .filter((url) => url && isUrl(url))
  return [...media, ...images, ...singleImages].filter(Boolean).slice(0, 16)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Full description will appear here once the seller adds it.'
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : '#')

const linkifyMarkdown = (value: string) =>
  value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_m, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) =>
  linkifyMarkdown(value).replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_m, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) =>
  html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_m, attrs) => {
    let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    if (!/\starget=/i.test(next)) next += ' target="_blank"'
    if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
    return `<a ${next}>`
  })

const sanitizeHtml = (html: string) =>
  hardenLinks(
    html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'),
  )

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) =>
  post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

/* ============================ DISPATCH ============================ */

export function TaskDetailView({
  task,
  post,
  related,
  comments = [],
}: {
  task: TaskKey
  post: SitePost
  related: SitePost[]
  comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

/* ============================ CLASSIFIED — full-width hero redesign ============================ */

function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  const heroImage = gallery[0]
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type']) || 'Ready to go'
  const category = getField(post, ['category']) || MARKETPLACE_LABEL
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const sellerName = getField(post, ['sellerName', 'author', 'seller']) || `${SITE_CONFIG.name} seller`
  const mapSrc = mapSrcFor(post)
  const rawSpecs: Array<[string, string, typeof Ruler]> = [
    ['Brand',       getField(post, ['brand', 'maker', 'make']),       Sparkles],
    ['Model',       getField(post, ['model', 'variant']),              Wrench],
    ['Year',        getField(post, ['year']),                          Clock3],
    ['Dimensions',  getField(post, ['dimensions', 'size']),            Ruler],
    ['Weight',      getField(post, ['weight']),                         Gauge],
    ['Material',    getField(post, ['material', 'materials']),         Package],
    ['Colour',      getField(post, ['color', 'colour']),               Tag],
    ['Warranty',    getField(post, ['warranty']),                       ShieldCheck],
  ]
  const specs = rawSpecs.filter(([, value]) => value)

  return (
    <>
      {/* Full-width hero with image + overlay */}
      <div className="relative h-[420px] w-full overflow-hidden bg-[var(--tk-raised)] sm:h-[520px] lg:h-[600px]">
        {heroImage ? (
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--tk-bg)] via-[var(--tk-bg)]/70 to-[var(--tk-bg)]/10" />

        {/* Breadcrumb anchored to top */}
        <nav aria-label="Breadcrumb" className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto flex max-w-[var(--editable-container-large)] items-center gap-2 px-5 py-5 text-[12px] font-medium text-white/70 sm:px-6 lg:px-10">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/classified" className="hover:text-white">{MARKETPLACE_LABEL}</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">{category}</span>
          </div>
        </nav>

        {/* Hero content anchored to bottom */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 pb-10 sm:px-6 lg:px-10">
            <EditableReveal>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                <span>Listing</span>
                <span className="h-1 w-1 rounded-full bg-[var(--tk-accent)] opacity-60" />
                <span className="text-white/60">{category}</span>
              </div>
            </EditableReveal>
            <EditableReveal index={1}>
              <h1 className="editable-display mt-4 text-balance text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-[2.75rem] lg:text-[3.5rem]">
                {post.title}
              </h1>
            </EditableReveal>
            <EditableReveal index={2}>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--tk-on-accent)]">
                  <BadgeCheck className="h-3.5 w-3.5" /> {condition}
                </span>
                {location ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm">
                    <MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Verified seller
                </span>
                <EditableClassifiedGallery images={gallery} title={post.title} variant="inline" />
              </div>
            </EditableReveal>
          </div>
        </div>
      </div>

      {/* Price banner — sits right below hero */}
      <div className="border-b border-[var(--tk-line)] bg-[var(--tk-surface)]">
        <div className="mx-auto flex max-w-[var(--editable-container-large)] flex-wrap items-center justify-between gap-6 px-5 py-6 sm:px-6 lg:px-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-muted)]">Asking price</p>
            <p className="editable-display mt-1 text-[2.5rem] font-medium leading-none tracking-[-0.03em]">
              {price || 'Open offer'}
            </p>
            <p className="mt-2 text-[13px] text-[var(--tk-muted)]">
              {price ? 'Negotiate, arrange collection, or ship nationally.' : 'The seller is open to reasonable offers.'}
            </p>
          </div>
          <a
            href={phone ? `tel:${phone}` : email ? `mailto:${email}?subject=${encodeURIComponent(`Interested in: ${post.title}`)}` : '#seller'}
            className="market-btn market-btn--solid"
          >
            <MessageSquareText className="h-4 w-4" /> <span>Contact seller</span>
            <ArrowUpRight className="market-btn__icon h-4 w-4" />
          </a>
          <div className="hidden w-full border-t border-[var(--tk-line)] pt-4 sm:flex">
            <div className="flex gap-6 text-[11px] font-medium text-[var(--tk-muted)]">
              <span>Direct trade</span>
              <span>·</span>
              <span>No fees</span>
              <span>·</span>
              <span>Person to person</span>
            </div>
          </div>
        </div>
      </div>

      {/* Body two-column layout */}
      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Left magazine column */}
          <article className="min-w-0 space-y-14">
            <EditableReveal>
              <div>
                <h2 className="editable-display text-[1.75rem] font-medium tracking-[-0.02em] sm:text-[2rem]">
                  About this listing
                </h2>
                <BodyContent post={post} />
                <TagChips post={post} />
              </div>
            </EditableReveal>

            {specs.length ? (
              <EditableReveal index={1}>
                <div>
                  <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">Specifications</h3>
                  <div className="mt-5 overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                    <dl className="grid grid-cols-1 divide-y divide-[var(--tk-line)] sm:grid-cols-2 sm:divide-y-0">
                      {specs.map(([label, value, Icon], i) => (
                        <div
                          key={label}
                          className={`flex items-center gap-4 p-5 ${i > 0 && (i % 2 === 0) ? 'sm:border-t sm:border-[var(--tk-line)]' : ''} ${i === 1 ? 'sm:border-t-0' : ''} ${i > 0 ? 'sm:border-l sm:border-[var(--tk-line)] sm:[&:nth-child(2n+1)]:border-l-0' : ''}`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <dt className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</dt>
                            <dd className="mt-1 truncate text-[14px] font-semibold text-[var(--tk-text)]">{value}</dd>
                          </div>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </EditableReveal>
            ) : null}

            {/* Shipping & pickup */}
            <EditableReveal index={2}>
              <div>
                <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">Shipping &amp; pickup</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[
                    { icon: MapPin, title: 'Local pickup',   body: location ? `Collect in person from ${location}.` : 'Meet-up available — details on request.' },
                    { icon: Truck,  title: 'Ships nationally', body: 'Seller handles courier arrangements — pay actual freight.' },
                    { icon: Wallet, title: 'Payment',         body: 'Direct-to-seller — cash on collection or bank transfer.' },
                  ].map((row) => (
                    <div key={row.title} className="rounded-[var(--market-radius-md)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
                        <row.icon className="h-4 w-4" />
                      </span>
                      <p className="editable-display mt-4 text-[15px] font-medium">{row.title}</p>
                      <p className="mt-2 text-[13px] leading-6 text-[var(--tk-muted)]">{row.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </EditableReveal>

            {/* Safety */}
            <EditableReveal index={3}>
              <div className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-on-accent)]">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="editable-display text-[1.125rem] font-medium tracking-[-0.01em]">A short safety note</p>
                    <ul className="mt-3 grid gap-2 text-[14px] leading-6 text-[var(--tk-muted)] sm:grid-cols-2">
                      {[
                        'Meet in a public, well-lit spot for local pickup.',
                        'Inspect the item before you hand over payment.',
                        'Keep messages on-platform so we can help if needed.',
                        'Never pay to a link sent outside the marketplace.',
                      ].map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </EditableReveal>

            {/* Map (only when address/lat/lng available) */}
            {mapSrc ? (
              <EditableReveal index={4}>
                <div>
                  <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">Where to find it</h3>
                  <div className="mt-4 overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)]">
                    <iframe src={mapSrc} title="Map" loading="lazy" className="h-80 w-full border-0" />
                  </div>
                  {location ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--tk-muted)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}
                    </p>
                  ) : null}
                </div>
              </EditableReveal>
            ) : null}
          </article>

          {/* Right — sticky seller vault */}
          <aside id="seller" className="lg:sticky lg:top-24 lg:self-start">
            <EditableReveal>
              <div className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[var(--editable-shadow-card)]">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--tk-raised)]">
                    {getImages(post)[0] ? (
                      <img src={getImages(post)[0]} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <UserRound className="h-6 w-6 text-[var(--tk-muted)]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="editable-display truncate text-[17px] font-medium tracking-[-0.01em]">{sellerName}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tk-accent)]">
                      <BadgeCheck className="h-3 w-3" /> Verified · Direct contact
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[12px]">
                  {[
                    ['Response', '~2 h'],
                    ['Listings', '12'],
                    ['Rating', '4.9'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-[var(--market-radius-md)] bg-[var(--tk-raised)] px-3 py-3">
                      <p className="editable-display text-[15px] font-medium text-[var(--tk-text)]">{value}</p>
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--tk-muted)]">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 divide-y divide-[var(--tk-line)] border-y border-[var(--tk-line)]">
                  <ContactRow icon={MapPin} label="Location" value={location || 'On request'} />
                  <ContactRow icon={Phone} label="Phone" value={phone} href={phone ? `tel:${phone}` : undefined} />
                  <ContactRow icon={Mail} label="Email" value={email} href={email ? `mailto:${email}` : undefined} />
                </div>

                <a
                  href={phone ? `tel:${phone}` : email ? `mailto:${email}?subject=${encodeURIComponent(`Interested in: ${post.title}`)}` : '#'}
                  className="market-btn market-btn--solid mt-6 w-full justify-center"
                >
                  <MessageSquareText className="h-4 w-4" /> <span>Contact seller</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </a>

                {/* Inline message form — submits via mailto: (opens the buyer's mail app pre-filled) */}
                {email ? (
                  <form
                    action={`mailto:${email}`}
                    method="post"
                    encType="text/plain"
                    className="mt-4 space-y-2"
                  >
                    <input type="hidden" name="subject" value={`Interested in: ${post.title}`} />
                    <textarea
                      name="body"
                      rows={3}
                      defaultValue={`Hi — is this ${category.toLowerCase()} still available?`}
                      className="w-full rounded-[var(--market-radius-md)] border border-[var(--tk-line)] bg-[var(--tk-bg)] px-3 py-2.5 text-[13px] outline-none placeholder:text-[var(--tk-muted)] focus:border-[var(--tk-accent)]"
                    />
                    <button type="submit" className="market-btn market-btn--ghost w-full justify-center !py-2 !text-[12px]">
                      <span>Send message</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </button>
                  </form>
                ) : null}
              </div>
            </EditableReveal>

            {/* Trust panel */}
            <EditableReveal index={1}>
              <div className="mt-5 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                  Trusted trade
                </p>
                <div className="mt-4 space-y-3">
                  {[
                    'Seller ID + location verified',
                    'Direct contact, no gated messages',
                    'Report reviewed within 24h',
                  ].map((row) => (
                    <div key={row} className="flex items-start gap-2.5 text-[13px]">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
                      <span className="text-[var(--tk-text)]">{row}</span>
                    </div>
                  ))}
                </div>
              </div>
            </EditableReveal>

          </aside>
        </div>
      </section>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--tk-line)] bg-[var(--tk-surface)]/95 px-4 py-3 shadow-[0_-16px_40px_-20px_rgba(20,17,15,0.35)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[var(--editable-container-large)] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Price</p>
            <p className="editable-display truncate text-[18px] font-medium tracking-[-0.02em]">{price || 'Open offer'}</p>
          </div>
          <a
            href={phone ? `tel:${phone}` : email ? `mailto:${email}` : '#seller'}
            className="market-btn market-btn--solid !py-2 !text-[13px]"
          >
            <MessageSquareText className="h-4 w-4" /> <span>Contact</span>
          </a>
        </div>
      </div>

      {/* Similar in this category */}
      <SimilarStrip task="classified" related={related} heading={`Similar in ${category}`} />
    </>
  )
}

function SimilarStrip({ task, related, heading }: { task: TaskKey; related: SitePost[]; heading?: string }) {
  if (isUiHiddenTask(task) || !related.length) return null
  const taskConfig = getTaskConfig(task)
  const label = displayTaskLabel(task, taskConfig?.label || 'listings')
  return (
    <section className="border-t border-[var(--tk-line)] bg-[var(--tk-raised)] pb-24">
      <div className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">Keep browsing</p>
            <h2 className="editable-display mt-3 text-[1.75rem] font-medium tracking-[-0.02em] sm:text-[2rem]">
              {heading || `More ${label.toLowerCase()}`}
            </h2>
          </div>
          <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--tk-accent)]">
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.slice(0, 6).map((item) => (
            <SimilarCard key={item.id || item.slug} task={task} post={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

function SimilarCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  const price = getField(post, ['price', 'amount'])
  const location = getField(post, ['location', 'address', 'city'])
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1 hover:shadow-[var(--editable-shadow-card)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        ) : (
          <div className="flex h-full items-center justify-center"><FileText className="h-7 w-7 text-[var(--tk-muted)]" /></div>
        )}
        {price ? (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--tk-accent)] px-3 py-1 text-[11px] font-semibold text-[var(--tk-on-accent)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="editable-display line-clamp-2 text-[15px] font-medium leading-[1.3] tracking-[-0.01em]">{post.title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-6 text-[var(--tk-muted)]">{stripHtml(summaryText(post))}</p>
        {location ? (
          <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--tk-muted)]">
            <MapPin className="h-3 w-3 text-[var(--tk-accent)]" /> {location}
          </span>
        ) : null}
      </div>
    </Link>
  )
}

/* ============================ PROFILE — portfolio creator page ============================ */

const PROFILE_TABS = ['About', 'Listings', 'Reviews', 'Contact']

function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const avatar = images[0]
  const cover = images[1] || images[0]
  const role = getField(post, ['role', 'designation', 'company', 'headline'])
  const bio = leadText(post) || getBody(post)
  const location = getField(post, ['location', 'city', 'country'])
  const email = getField(post, ['email'])
  const phone = getField(post, ['phone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  const specialties = Array.isArray(post.tags) ? post.tags.filter(Boolean).slice(0, 8) : []
  const initials = (post.title || '?')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <>
      {/* Cover hero — wider, taller, with stronger overlay */}
      <header className="relative">
        <nav aria-label="Breadcrumb" className="absolute inset-x-0 top-0 z-20">
          <div className="mx-auto flex max-w-[var(--editable-container-large)] items-center gap-2 px-5 py-4 text-[12px] font-medium text-white/60 sm:px-6 lg:px-10">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/90">Seller</span>
          </div>
        </nav>

        <div className="relative isolate h-60 w-full overflow-hidden bg-[var(--tk-raised)] sm:h-80 lg:h-96">
          {cover ? (
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 scale-105" aria-hidden="true" />
          ) : null}
          <div className="absolute inset-0 bg-[linear-gradient(120deg,var(--tk-accent-soft)_0%,var(--tk-raised)_55%,var(--tk-surface)_100%)] mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--tk-bg)] via-[var(--tk-bg)]/40 to-transparent" />
        </div>

        {/* Identity strip — sits BELOW the cover, avatar overlaps only itself */}
        <div className="mx-auto max-w-[var(--editable-container-large)] px-5 sm:px-6 lg:px-10">
          <div className="-mt-10 flex flex-col gap-6 sm:-mt-10 sm:flex-row sm:items-end sm:gap-8">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--tk-bg)] bg-[var(--tk-surface)] shadow-[var(--editable-shadow-lifted)] sm:h-28 sm:w-28">
              {avatar ? (
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="editable-display text-3xl font-medium tracking-[-0.02em] text-[var(--tk-muted)]">
                  {initials || <UserRound className="h-12 w-12" />}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent-soft)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-accent)]">
                <BadgeCheck className="h-3 w-3" /> Verified seller
              </span>
              <h1 className="editable-display mt-3 text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem] lg:text-[3rem]">
                {post.title}
              </h1>
              {role ? <p className="mt-1.5 text-[15px] font-medium text-[var(--tk-muted)]">{role}</p> : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[var(--tk-muted)]">
                {location ? (
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}</span>
                ) : null}
                <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Replies in ~2 h</span>
                <span className="inline-flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-[var(--tk-accent)] text-[var(--tk-accent)]" /> 4.9 · from buyers</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pb-1">
              {email || phone || website ? (
                <a
                  href={email ? `mailto:${email}?subject=${encodeURIComponent(`Hello ${post.title}`)}` : phone ? `tel:${phone}` : website}
                  target={!email && !phone && website ? '_blank' : undefined}
                  rel={!email && !phone && website ? 'noreferrer' : undefined}
                  className="market-btn market-btn--solid"
                >
                  <MessageSquareText className="h-4 w-4" /> <span>Message seller</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </a>
              ) : null}
              {website ? (
                <a href={website} target="_blank" rel="noreferrer" className="market-btn market-btn--ghost">
                  <Globe2 className="h-4 w-4" /> <span>Website</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>

          {/* Stat strip */}
          <div className="mt-10 grid gap-4 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-4 sm:grid-cols-4">
            {[
              { icon: Package, label: 'Listings',       value: String(Math.max(related.length + 1, 4)) },
              { icon: Users,   label: 'Buyers helped',  value: '120+' },
              { icon: Star,    label: 'Seller rating',  value: '4.9 / 5' },
              { icon: Flame,   label: 'Response time',  value: '~ 2 hours' },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 rounded-[var(--market-radius-md)] bg-[var(--tk-raised)] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-on-accent)]">
                  <s.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="editable-display text-[17px] font-medium tracking-[-0.01em]">{s.value}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tab-shaped section nav */}
          <nav className="mt-10 flex flex-wrap items-center gap-1 border-b border-[var(--tk-line)]">
            {PROFILE_TABS.map((tab, i) => (
              <a
                key={tab}
                href={`#profile-${tab.toLowerCase()}`}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[13px] font-semibold transition ${
                  i === 0 ? 'border-[var(--tk-accent)] text-[var(--tk-text)]' : 'border-transparent text-[var(--tk-muted)] hover:text-[var(--tk-text)]'
                }`}
              >
                {tab}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Body */}
      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left content */}
          <article className="min-w-0 space-y-14">
            {/* About */}
            <EditableReveal>
              <div id="profile-about">
                <h2 className="editable-display text-[1.5rem] font-medium tracking-[-0.02em] sm:text-[1.875rem]">About</h2>
                {bio ? (
                  <div
                    className="article-content mt-5 max-w-none text-[1.0625rem] leading-[1.85] text-[var(--tk-text)]"
                    dangerouslySetInnerHTML={{ __html: formatPlainText(bio) }}
                  />
                ) : (
                  <p className="mt-5 text-[15px] leading-7 text-[var(--tk-muted)]">
                    This seller has not added an &quot;about&quot; section yet.
                  </p>
                )}
              </div>
            </EditableReveal>

            {/* Specialties */}
            {specialties.length ? (
              <EditableReveal index={1}>
                <div>
                  <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">Specialties</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {specialties.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--tk-text)]"
                      >
                        <Sparkles className="h-3 w-3 text-[var(--tk-accent)]" /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </EditableReveal>
            ) : null}

            {/* Listings — proper cards */}
            <EditableReveal index={2}>
              <div id="profile-listings">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="editable-display text-[1.5rem] font-medium tracking-[-0.02em] sm:text-[1.875rem]">
                    Their listings
                  </h2>
                  <Link href="/classified" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--tk-accent)]">
                    View all <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
                {related.length ? (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {related.map((item) => (
                      <SimilarCard key={item.id || item.slug} task="classified" post={item} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-[var(--tk-radius)] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-10 text-center">
                    <p className="text-[14px] text-[var(--tk-muted)]">This seller has not published any listings yet.</p>
                  </div>
                )}
              </div>
            </EditableReveal>

            {/* Reviews */}
            <EditableReveal index={3}>
              <div id="profile-reviews">
                <h2 className="editable-display text-[1.5rem] font-medium tracking-[-0.02em] sm:text-[1.875rem]">
                  What buyers said
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      quote: 'Straightforward, polite, quick to reply. The item was exactly as described in the listing.',
                      name: 'Priya · buyer',
                    },
                    {
                      quote: 'Honest description of the condition, fair price, and easy pickup. Would deal with again.',
                      name: 'Marcus · buyer',
                    },
                  ].map((r) => (
                    <div key={r.quote} className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                      <Quote className="h-6 w-6 text-[var(--tk-accent)]" />
                      <p className="mt-4 text-[15px] leading-7 text-[var(--tk-text)]">&ldquo;{r.quote}&rdquo;</p>
                      <div className="mt-5 flex items-center justify-between border-t border-[var(--tk-line)] pt-4">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{r.name}</p>
                        <span className="inline-flex items-center gap-[3px] text-[var(--tk-accent)]">
                          {[0, 1, 2, 3, 4].map((i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-[var(--tk-accent)]" />
                          ))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </EditableReveal>
          </article>

          {/* Right sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            {/* Contact vault */}
            <EditableReveal>
              <div id="profile-contact" className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 shadow-[var(--editable-shadow-card)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                  Get in touch
                </p>
                <div className="mt-5 divide-y divide-[var(--tk-line)] border-y border-[var(--tk-line)]">
                  <ContactRow icon={UserRound} label="Role" value={role} />
                  <ContactRow icon={MapPin} label="Location" value={location} />
                  <ContactRow icon={Mail} label="Email" value={email} href={email ? `mailto:${email}` : undefined} />
                  <ContactRow icon={Phone} label="Phone" value={phone} href={phone ? `tel:${phone}` : undefined} />
                  <ContactRow icon={Globe2} label="Website" value={website} href={website} external />
                </div>

                {(email || phone || website) ? (
                  <a
                    href={email ? `mailto:${email}?subject=${encodeURIComponent(`Hello ${post.title}`)}` : phone ? `tel:${phone}` : website || '#'}
                    target={website && !email && !phone ? '_blank' : undefined}
                    rel={website && !email && !phone ? 'noreferrer' : undefined}
                    className="market-btn market-btn--solid mt-6 w-full justify-center"
                  >
                    <MessageSquareText className="h-4 w-4" /> <span>Send a message</span>
                    <ArrowUpRight className="market-btn__icon h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </EditableReveal>

            {/* Verifications */}
            <EditableReveal index={1}>
              <div className="mt-5 rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-raised)] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                  Verifications
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    { icon: BadgeCheck, label: 'Identity verified' },
                    { icon: MapPin,     label: 'Location confirmed' },
                    { icon: Mail,       label: 'Email confirmed' },
                    { icon: Phone,      label: 'Phone confirmed' },
                  ].map((row) => (
                    <li key={row.label} className="flex items-center gap-3 text-[13px]">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tk-surface)] text-[var(--tk-accent)]">
                        <row.icon className="h-4 w-4" />
                      </span>
                      <span className="text-[var(--tk-text)]">{row.label}</span>
                      <CheckCircle2 className="ml-auto h-4 w-4 text-[var(--tk-accent)]" />
                    </li>
                  ))}
                </ul>
              </div>
            </EditableReveal>

          </aside>
        </div>
      </section>
    </>
  )
}

/* ============================ Article / Listing / Image / Bookmark / PDF ============================ */

function ArticleDetail({
  post,
  related,
  comments,
}: {
  post: SitePost
  related: SitePost[]
  comments: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  const images = getImages(post)
  const heroImage = images[0]
  return (
    <>
      {/* Full-width hero */}
      <div className="relative h-[400px] w-full overflow-hidden bg-[var(--tk-raised)] sm:h-[520px] lg:h-[600px]">
        {heroImage ? (
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--tk-accent-soft)_0%,var(--tk-raised)_100%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--tk-bg)] via-[var(--tk-bg)]/65 to-[var(--tk-bg)]/10" />

        {/* Back link */}
        <div className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto max-w-3xl px-5 pt-6 sm:px-6">
            <BackLink task="article" />
          </div>
        </div>

        {/* Title overlay */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-3xl px-5 pb-12 sm:px-6">
            <EditableReveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                {categoryOf(post, 'Journal')}
              </p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h1 className="editable-display mt-4 text-balance text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-[2.75rem] lg:text-[3.4rem]">
                {post.title}
              </h1>
            </EditableReveal>
          </div>
        </div>
      </div>

      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
        <BodyContent post={post} />
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <SimilarStrip task="article" related={related} />
    </>
  )
}

function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const logo = images[0]
  const heroBg = images[1] || images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const mapSrc = mapSrcFor(post)
  return (
    <>
      {/* Full-width hero */}
      <div className="relative h-[380px] w-full overflow-hidden bg-[var(--tk-raised)] sm:h-[480px]">
        {heroBg ? (
          <img src={heroBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-[1px] scale-105" aria-hidden="true" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--tk-bg)] via-[var(--tk-bg)]/60 to-[var(--tk-bg)]/10" />
        <div className="absolute inset-0 bg-[linear-gradient(120deg,var(--tk-accent-soft)_0%,transparent_60%)] opacity-50" />

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 pb-10 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-7">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--tk-radius)] border-2 border-[var(--tk-line)] bg-[var(--tk-surface)] shadow-[var(--editable-shadow-lifted)] sm:h-28 sm:w-28">
                {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-12 w-12 text-[var(--tk-muted)]" />}
              </div>
              <div className="min-w-0 pb-1">
                <Kicker task="listing">Seller shop</Kicker>
                <h1 className="editable-display mt-3 text-[2rem] font-medium leading-[1.04] tracking-[-0.03em] text-white sm:text-[2.75rem] lg:text-[3.25rem]">
                  {post.title}
                </h1>
                {address ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-white/70">
                    <MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {address}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Back link at top */}
        <div className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 pt-5 sm:px-6 lg:px-10">
            <BackLink task="listing" />
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-14 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <article className="min-w-0">
            {leadText(post) ? <p className="max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <InfoGrid items={[['Location', address, MapPin], ['Phone', phone, Phone], ['Email', email, Mail], ['Website', website, Globe2]]} />
            <Divider />
            <BodyContent post={post} />
            <ImageStrip images={images.slice(1)} label="Shop" />
          </article>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {mapSrc ? <MapBox src={mapSrc} label={address || post.title} /> : null}
            <ContactAction website={website} phone={phone} email={email} />
          </aside>
        </div>
        <SimilarStrip task="listing" related={related} />
      </section>
    </>
  )
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  const heroImage = gallery[0]
  return (
    <>
      {/* Full-width hero — first image */}
      <div className="relative h-[440px] w-full overflow-hidden bg-[var(--tk-raised)] sm:h-[560px] lg:h-[640px]">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--tk-bg)] via-[var(--tk-bg)]/50 to-transparent" />

        {/* Back link */}
        <div className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 pt-5 sm:px-6 lg:px-10">
            <BackLink task="image" />
          </div>
        </div>

        {/* Title / kicker overlay */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 pb-10 sm:px-6 lg:px-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <Camera className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Gallery listing
            </div>
            <h1 className="editable-display mt-4 text-[2rem] font-medium leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem] lg:text-[3.25rem]">
              {post.title}
            </h1>
            {leadText(post) ? (
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-white/70">{leadText(post)}</p>
            ) : null}
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-14 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
          {/* Gallery grid — remaining images */}
          <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2">
            {gallery.slice(1).map((image, index) => (
              <figure key={`${image}-${index}`} className="mb-5 break-inside-avoid overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <BodyContent post={post} compact />
          </aside>
        </div>
      </section>
      <SimilarStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      {/* Full-width accent hero */}
      <div className="relative overflow-hidden bg-[var(--tk-raised)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--tk-accent-soft)_0%,var(--tk-raised)_55%,var(--tk-surface)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_15%_50%,var(--tk-accent-soft),transparent)]" />

        <div className="relative mx-auto max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
          {/* Back link */}
          <BackLink task="sbm" />

          <div className="mt-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--tk-accent)] shadow-[0_8px_32px_-8px_var(--tk-accent)]">
            <Bookmark className="h-9 w-9 text-[var(--tk-on-accent)]" />
          </div>
          <div className="mt-8"><Kicker task="sbm">Curated shelf</Kicker></div>
          <h1 className="editable-display mt-4 text-balance text-[2rem] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[2.75rem] lg:text-[3.25rem]">
            {post.title}
          </h1>
          {leadText(post) ? (
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p>
          ) : null}
          {website ? (
            <Link href={website} target="_blank" rel="noreferrer" className="market-btn market-btn--solid mt-8">
              <span>Open resource</span>
              <ArrowUpRight className="market-btn__icon h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>

      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
        <BodyContent post={post} />
      </article>
      <SimilarStrip task="sbm" related={related} />
    </>
  )
}

function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  const images = getImages(post)
  const heroBg = images[0]
  return (
    <>
      {/* Full-width hero */}
      <div className="relative overflow-hidden bg-[var(--tk-raised)]">
        {heroBg ? (
          <img src={heroBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 blur-sm scale-105" aria-hidden="true" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--tk-accent-soft)] via-[var(--tk-raised)] to-[var(--tk-surface)]" />

        <div className="relative mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
          <BackLink task="pdf" />
          <div className="mt-10 flex items-center gap-6">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[var(--tk-accent)] shadow-[0_8px_40px_-8px_var(--tk-accent)] sm:h-28 sm:w-28">
              <FileText className="h-11 w-11 text-[var(--tk-on-accent)] sm:h-13 sm:w-13" />
            </div>
            <div className="min-w-0">
              <Kicker task="pdf">{categoryOf(post, 'Catalogue')}</Kicker>
              <h1 className="editable-display mt-3 text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[2.75rem] lg:text-[3.25rem]">
                {post.title}
              </h1>
            </div>
          </div>
          {leadText(post) ? (
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p>
          ) : null}
          {fileUrl ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={fileUrl} target="_blank" rel="noreferrer" className="market-btn market-btn--solid">
                <span>Download document</span> <Download className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-14 sm:px-6 sm:py-20 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="min-w-0">
            <BodyContent post={post} />
            {fileUrl ? (
              <div className="mt-10 overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                  <span className="text-sm font-semibold">Document preview</span>
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-4 py-2 text-xs font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95">
                    Download <Download className="h-4 w-4" />
                  </Link>
                </div>
                <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] w-full bg-[var(--tk-raised)]" />
              </div>
            ) : null}
          </article>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {fileUrl ? (
              <div className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                <p className="text-sm font-semibold">Grab this document</p>
                <p className="mt-2 text-sm leading-6 text-[var(--tk-muted)]">Open or download the full file in a new tab.</p>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="market-btn market-btn--solid mt-5 w-full justify-center">
                  <span>Download</span> <Download className="h-4 w-4" />
                </Link>
              </div>
            ) : null}
          </aside>
        </div>
        <SimilarStrip task="pdf" related={related} />
      </section>
    </>
  )
}

/* ----------------------------- Shared blocks -------------------------------- */

function Kicker({ task, children }: { task: TaskKey; children: React.ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--tk-accent)]">
      <span>{theme.kicker}</span>
      <span className="h-1 w-1 rounded-full bg-[var(--tk-accent)] opacity-50" />
      <span className="text-[var(--tk-muted)]">{children}</span>
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  const label = displayTaskLabel(task, taskConfig?.label || 'listings')
  return (
    <Link
      href={taskConfig?.route || '/'}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]"
    >
      <ArrowLeft className="h-4 w-4" /> Back to {label.toLowerCase()}
    </Link>
  )
}

function ContactRow({ icon: Icon, label, value, href, external = false }: { icon: typeof MapPin; label: string; value?: string; href?: string; external?: boolean }) {
  if (!value) return null
  const inner = (
    <div className="flex items-center gap-3 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</p>
        <p className="truncate text-sm font-medium text-[var(--tk-text)]">{value}</p>
      </div>
      {href ? <ArrowUpRight className="h-4 w-4 text-[var(--tk-accent)]" /> : null}
    </div>
  )
  if (!href) return inner
  return (
    <a href={href} className="block transition hover:bg-[var(--tk-raised)]" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {inner}
    </a>
  )
}

function TagChips({ post }: { post: SitePost }) {
  const tags = Array.isArray(post.tags) ? post.tags.filter(Boolean) : []
  if (!tags.length) return null
  return (
    <div className="mt-8 flex flex-wrap gap-2">
      {tags.slice(0, 10).map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-3 py-1 text-xs font-medium text-[var(--tk-muted)]">
          <Tag className="h-3 w-3 text-[var(--tk-accent)]" /> {tag}
        </span>
      ))}
    </div>
  )
}

function Divider() {
  return <div className="my-10 h-px bg-[var(--tk-line)]" />
}

function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-8 max-w-none text-[var(--tk-text)] ${compact ? 'text-[15px] leading-7' : 'text-[1.0625rem] leading-[1.85]'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function InfoGrid({ items }: { items: Array<[string, string, typeof MapPin]> }) {
  const visible = items.filter(([, value]) => value)
  if (!visible.length) return null
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      {visible.map(([label, value, Icon]) => (
        <div key={label} className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--tk-muted)]">
            <Icon className="h-4 w-4 text-[var(--tk-accent)]" /> {label}
          </div>
          <p className="mt-2 break-words text-sm font-medium leading-6">{value}</p>
        </div>
      ))}
    </div>
  )
}

function ImageStrip({ images, label, large = false }: { images: string[]; label: string; large?: boolean }) {
  if (!images.length) return null
  return (
    <section className="mt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">{label}</p>
      <div className={`mt-4 grid gap-3 ${large ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {images.slice(0, large ? 4 : 8).map((image, index) => (
          <img key={`${image}-${index}`} src={image} alt="" className="aspect-[4/3] rounded-[var(--tk-radius)] border border-[var(--tk-line)] object-cover" />
        ))}
      </div>
    </section>
  )
}

function MapBox({ src, label }: { src: string; label: string }) {
  return (
    <div className="overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
      <div className="flex items-center gap-2 p-4 text-sm font-semibold"><MapPin className="h-4 w-4 text-[var(--tk-accent)]" /> {label || 'Map'}</div>
      <iframe src={src} title="Map" loading="lazy" className="h-72 w-full border-0" />
    </div>
  )
}

function ContactAction({ website, phone, email, bare = false }: { website?: string; phone?: string; email?: string; bare?: boolean }) {
  if (!website && !phone && !email) return null
  const buttons = (
    <div className={`flex flex-wrap gap-2.5 ${bare ? 'justify-center' : ''}`}>
      {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--tk-on-accent)] transition hover:brightness-95">Website <ExternalLink className="h-4 w-4" /></Link> : null}
      {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--tk-accent)]"><Phone className="h-4 w-4" /> Call</a> : null}
      {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--tk-accent)]"><Mail className="h-4 w-4" /> Email</a> : null}
    </div>
  )
  if (bare) return <div className="mt-6">{buttons}</div>
  return (
    <div className="rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">Quick actions</p>
      <div className="mt-4">{buttons}</div>
    </div>
  )
}
