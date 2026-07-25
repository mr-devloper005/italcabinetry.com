import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Filter, MapPin, Search, Tag } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { displayTaskLabel, isUiHiddenTask, MARKETPLACE_LABEL } from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => (typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : '')
const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const compactRaw = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? (content.images.find((item) => typeof item === 'string') as string | undefined) : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
      compactRaw(content.description) ||
      compactRaw(content.excerpt) ||
      compactRaw(content.body) ||
      '',
  )
}
const priceOf = (post: SitePost) => {
  const content = getContent(post)
  return compactRaw(content.price) || compactRaw(content.amount)
}
const locationOf = (post: SitePost) => {
  const content = getContent(post)
  return compactRaw(content.location) || compactRaw(content.address) || compactRaw(content.city)
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  // Hard-filter hidden tasks from any search result.
  if (derivedTask && isUiHiddenTask(String(derivedTask))) return false
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = task ? SITE_CONFIG.tasks.find((item) => item.key === task)?.route : undefined
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const rawLabel = SITE_CONFIG.tasks.find((item) => item.key === task)?.label || 'Post'
  const taskLabel = task ? displayTaskLabel(task, rawLabel) : rawLabel
  const price = priceOf(post)
  const location = locationOf(post)
  const strong = index % 5 === 0

  return (
    <Link
      href={href}
      className={`group block overflow-hidden rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[var(--editable-shadow-lifted)] ${strong ? 'md:col-span-2' : ''}`}
    >
      {image ? (
        <div className={`relative overflow-hidden bg-[var(--slot4-media-bg)] ${strong ? 'aspect-[16/8]' : 'aspect-[16/10]'}`}>
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
            <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-page-text)]">
              {taskLabel}
            </span>
            {price ? (
              <span className="rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-[11px] font-semibold text-[var(--slot4-on-accent)]">
                {price}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="p-6">
        {!image ? (
          <span className="rounded-full bg-[var(--slot4-page-text)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-page-bg)]">
            {taskLabel}
          </span>
        ) : null}
        <h2 className="editable-display mt-4 line-clamp-2 text-[1.375rem] font-medium leading-[1.15] tracking-[-0.015em]">
          {post.title}
        </h2>
        {summary ? (
          <p className="mt-3 line-clamp-2 text-[14px] leading-[1.65] text-[var(--slot4-muted-text)]">{summary}</p>
        ) : null}
        <div className="mt-5 flex items-center justify-between border-t border-[var(--editable-border)] pt-4">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--slot4-muted-text)]">
            {location ? (
              <>
                <MapPin className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {location}
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {taskLabel}
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--slot4-accent)]">
            Open <ArrowUpRight className="h-3.5 w-3.5 transition duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length
    ? feed.posts
    : useMaster
    ? []
    : SITE_CONFIG.tasks
        .filter((item) => item.enabled && !isUiHiddenTask(item.key))
        .flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  // Hide profile from the task filter options entirely.
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled && !isUiHiddenTask(item.key))

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pb-24">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <EditableReveal>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                  {pagesContent.search.hero.badge}
                </span>
                <h1 className="editable-display mt-5 text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4rem]">
                  {pagesContent.search.hero.title}
                </h1>
                <p className="mt-6 max-w-xl text-[1.0625rem] leading-[1.65] text-[var(--slot4-muted-text)]">
                  {pagesContent.search.hero.description}
                </p>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <form
                action="/search"
                className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-5 shadow-[var(--editable-shadow-card)] sm:p-6"
              >
                <input type="hidden" name="master" value="1" />
                <label className="flex items-center gap-3 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3">
                  <Search className="h-5 w-5 text-[var(--slot4-accent)]" />
                  <input
                    name="q"
                    defaultValue={query}
                    placeholder={pagesContent.search.hero.placeholder}
                    className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                  />
                </label>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3">
                    <Filter className="h-4 w-4 text-[var(--slot4-accent)]" />
                    <input
                      name="category"
                      defaultValue={category}
                      placeholder="Category (e.g. vehicles)"
                      className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                    />
                  </label>
                  <select
                    name="task"
                    defaultValue={task}
                    className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3 text-[14px] font-semibold outline-none"
                  >
                    <option value="">All content types</option>
                    {enabledTasks.map((item) => (
                      <option key={item.key} value={item.key}>
                        {displayTaskLabel(item.key, item.label)}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="market-btn market-btn--solid mt-4 w-full justify-center">
                  <Search className="h-4 w-4" /> <span>Search {MARKETPLACE_LABEL.toLowerCase()}</span>
                </button>
              </form>
            </EditableReveal>
          </div>

          <EditableReveal>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--editable-border)] pt-10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                  {results.length} results
                </p>
                <h2 className="editable-display mt-3 text-[1.75rem] font-medium tracking-[-0.02em] sm:text-[2rem]">
                  {query ? `Results for "${query}"` : pagesContent.search.resultsTitle}
                </h2>
              </div>
              <Link href="/classified" className="market-btn market-btn--ghost">
                <span>Browse {MARKETPLACE_LABEL.toLowerCase()}</span>
                <ArrowUpRight className="market-btn__icon h-4 w-4" />
              </Link>
            </div>
          </EditableReveal>

          {results.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index}>
                  <SearchResultCard post={post} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[var(--market-radius-xl)] border border-dashed border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-10 text-center">
              <p className="editable-display text-[1.75rem] font-medium tracking-[-0.02em]">
                Nothing matched — yet.
              </p>
              <p className="mt-3 text-[14px] leading-7 text-[var(--slot4-muted-text)]">
                Try a different keyword, a broader category, or drop the content-type filter.
              </p>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
