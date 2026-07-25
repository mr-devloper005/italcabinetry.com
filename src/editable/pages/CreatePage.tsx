'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, FileText, ImageIcon, Lock, PlusCircle, Send, Sparkles, Tag } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { displayTaskLabel, isUiHiddenTask, MARKETPLACE_LABEL } from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Sparkles,
  classified: Tag,
  image: ImageIcon,
  pdf: FileText,
  sbm: PlusCircle,
  profile: Sparkles,
}

const fieldClass =
  'rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3 text-[14px] font-medium text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-accent)] focus:bg-[var(--slot4-surface-bg)]'
const textareaClass =
  'rounded-[var(--market-radius-md)] border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3.5 text-[14px] font-medium text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-accent)] focus:bg-[var(--slot4-surface-bg)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  // Hide profile from the picker; only public-facing tasks are creatable here.
  const enabledTasks = useMemo(
    () => SITE_CONFIG.tasks.filter((task) => task.enabled && !isUiHiddenTask(task.key)),
    [],
  )
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'classified') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTaskRaw = enabledTasks.find((item) => item.key === task) || enabledTasks[0]
  const activeTaskLabel = activeTaskRaw ? displayTaskLabel(activeTaskRaw.key, activeTaskRaw.label) : ''

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
          <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-16 sm:px-6 sm:py-24 lg:px-10">
            <EditableReveal>
              <div className="grid gap-10 rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8 shadow-[var(--editable-shadow-card)] md:grid-cols-[0.85fr_1.15fr] md:p-12">
                <div className="flex min-h-72 items-center justify-center rounded-[var(--market-radius-lg)] bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
                  <Lock className="h-20 w-20 opacity-75" />
                </div>
                <div className="self-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                    <Sparkles className="h-3 w-3" /> {pagesContent.create.locked.badge}
                  </span>
                  <h1 className="editable-display mt-6 text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.25rem]">
                    {pagesContent.create.locked.title}
                  </h1>
                  <p className="mt-5 max-w-xl text-[1.0625rem] leading-[1.65] text-[var(--slot4-muted-text)]">
                    {pagesContent.create.locked.description}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/login" className="market-btn market-btn--solid">
                      <span>Log in</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                    <Link href="/signup" className="market-btn market-btn--ghost">
                      <span>Create account</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </EditableReveal>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-14 sm:px-6 sm:py-20 lg:px-10">
          <EditableReveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                <Sparkles className="h-3 w-3" /> {pagesContent.create.hero.badge}
              </span>
              <h1 className="editable-display mt-6 text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.25rem] lg:text-[4rem]">
                {pagesContent.create.hero.title}
              </h1>
              <p className="mt-5 max-w-xl text-[1.0625rem] leading-[1.65] text-[var(--slot4-muted-text)]">
                {pagesContent.create.hero.description}
              </p>
            </div>
          </EditableReveal>

          <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Left — task picker + tips */}
            <aside className="space-y-8">
              <EditableReveal>
                <div className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                    Content type
                  </p>
                  <div className="mt-5 grid gap-3">
                    {enabledTasks.map((item) => {
                      const Icon = taskIcon[item.key] || FileText
                      const active = item.key === task
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setTask(item.key)}
                          className={`group flex items-start gap-4 rounded-[var(--market-radius-md)] border p-4 text-left transition duration-500 ${
                            active
                              ? 'border-transparent bg-[var(--slot4-page-text)] text-[var(--slot4-page-bg)] shadow-[var(--editable-shadow-card)]'
                              : 'border-[var(--editable-border)] bg-[var(--slot4-page-bg)] hover:-translate-y-0.5 hover:border-[var(--slot4-accent)]'
                          }`}
                        >
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[var(--slot4-accent-fill)] text-[var(--slot4-on-accent)]' : 'bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]'}`}>
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="editable-display block text-[15px] font-medium tracking-[-0.01em]">
                              {displayTaskLabel(item.key, item.label)}
                            </span>
                            <span className={`mt-1 block text-[13px] leading-5 ${active ? 'text-[var(--slot4-page-bg)]/75' : 'text-[var(--slot4-muted-text)]'}`}>
                              {item.description}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </EditableReveal>

              <EditableReveal index={1}>
                <div className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                    A good listing…
                  </p>
                  <ul className="mt-4 space-y-2.5 text-[14px] leading-6 text-[var(--slot4-page-text)]">
                    {[
                      'Uses your own photos, not stock',
                      'States a real price you would accept today',
                      'Names condition, dimensions, and any faults',
                      'Says where the item is and how to collect it',
                    ].map((tip) => (
                      <li key={tip} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--slot4-accent)]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </EditableReveal>
            </aside>

            {/* Right — form */}
            <EditableReveal index={1}>
              <form
                onSubmit={submit}
                className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-6 shadow-[var(--editable-shadow-card)] sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                      {MARKETPLACE_LABEL} · New {activeTaskLabel.toLowerCase()}
                    </p>
                    <h2 className="editable-display mt-2 text-[1.5rem] font-medium tracking-[-0.02em]">
                      {pagesContent.create.formTitle}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[var(--slot4-panel-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--slot4-page-text)]">
                    {session.name}
                  </span>
                </div>

                <div className="mt-6 grid gap-4">
                  <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Listing title" required />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. Vehicles)" />
                    <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Contact URL, website, or source" />
                  </div>
                  <input className={fieldClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="Featured image URL" />
                  <textarea className={`${textareaClass} min-h-24`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary — the one-liner buyers see on the shelf" required />
                  <textarea className={`${textareaClass} min-h-52`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Full description — condition, dimensions, faults, collection notes…" required />
                </div>

                {created ? (
                  <div className="mt-6 rounded-[var(--market-radius-md)] border border-[var(--slot4-accent-soft)] bg-[var(--slot4-accent-soft)]/60 p-4 text-[var(--slot4-page-text)]">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 className="h-5 w-5 text-[var(--slot4-accent)]" /> {pagesContent.create.successTitle}
                    </p>
                    <p className="mt-1 text-sm text-[var(--slot4-muted-text)]">"{created.title}"</p>
                  </div>
                ) : null}

                <button type="submit" className="market-btn market-btn--solid mt-6 w-full justify-center">
                  <Send className="h-4 w-4" /> <span>{pagesContent.create.submitLabel}</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </button>
              </form>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
