import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Compass, Handshake, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'

const VALUE_ICONS = [Handshake, Compass, HeartHandshake, ShieldCheck]

const STATS = [
  { value: '2019', label: 'Founded' },
  { value: '68',   label: 'Cities served' },
  { value: '1.2K+', label: 'Active members' },
  { value: '4.9',  label: 'Avg. member rating' },
]

const PILLARS = [
  {
    title: 'Straight talk over funnels',
    body: 'No paywalls between you and the person on the other side. Every important detail is on the page, not gated.',
  },
  {
    title: 'Curated over algorithmic',
    body: 'The home shelf is picked by hand every week. It is not tuned for outrage or dwell time.',
  },
  {
    title: 'Independent, not extractive',
    body: 'We do not run ads, sell your data, or take a cut of what happens between people. We keep the lights on through curation.',
  },
]

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Hero */}
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 pt-16 sm:px-6 sm:pt-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <EditableReveal>
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                  <Sparkles className="h-3 w-3" /> {pagesContent.about.badge}
                </span>
                <h1 className="editable-display mt-6 text-balance text-[2.75rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.75rem] lg:text-[4.5rem]">
                  {pagesContent.about.title}
                </h1>
              </div>
            </EditableReveal>
            <EditableReveal index={1}>
              <p className="max-w-xl text-[1.0625rem] leading-[1.7] text-[var(--slot4-muted-text)] sm:text-[1.125rem]">
                {pagesContent.about.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        {/* Stats band */}
        <section className="mx-auto mt-20 max-w-[var(--editable-container-large)] px-5 sm:px-6 lg:px-10">
          <EditableReveal>
            <div className="grid divide-y divide-[var(--editable-border)] rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="px-6 py-8">
                  <p className="editable-display text-[2.5rem] font-medium tracking-[-0.02em]">{stat.value}</p>
                  <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </EditableReveal>
        </section>

        {/* Story columns */}
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-24 sm:px-6 sm:py-28 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
            <EditableReveal>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                  How we operate
                </span>
                <h2 className="editable-display mt-5 text-[2rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]">
                  Three habits that shape everything we ship.
                </h2>
              </div>
            </EditableReveal>
            <div className="space-y-8">
              {PILLARS.map((p, i) => (
                <EditableReveal key={p.title} index={i}>
                  <div className="rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7">
                    <h3 className="editable-display text-[1.375rem] font-medium tracking-[-0.015em]">{p.title}</h3>
                    <p className="mt-3 text-[15px] leading-[1.75] text-[var(--slot4-muted-text)]">{p.body}</p>
                  </div>
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Paragraphs + values */}
        <section className="border-y border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
          <div className="mx-auto max-w-[var(--editable-container-large)] px-5 py-24 sm:px-6 sm:py-28 lg:px-10">
            <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr]">
              <EditableReveal>
                <div className="space-y-6 text-[15px] leading-[1.85] text-[var(--slot4-muted-text)]">
                  {pagesContent.about.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </EditableReveal>
              <div className="grid gap-4">
                {pagesContent.about.values.map((value, i) => {
                  const Icon = VALUE_ICONS[i % VALUE_ICONS.length]
                  return (
                    <EditableReveal key={value.title} index={i}>
                      <div className="rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-6">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="editable-display mt-5 text-[1.25rem] font-medium tracking-[-0.015em]">
                          {value.title}
                        </h3>
                        <p className="mt-3 text-[14px] leading-7 text-[var(--slot4-muted-text)]">{value.description}</p>
                      </div>
                    </EditableReveal>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-24 sm:px-6 sm:py-28 lg:px-10">
          <EditableReveal>
            <div className="relative overflow-hidden rounded-[var(--market-radius-xl)] bg-[var(--slot4-dark-bg)] px-8 py-16 text-[var(--slot4-dark-text)] sm:px-14 sm:py-20">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--slot4-accent)]/25 blur-3xl" />
              <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                    Get involved
                  </span>
                  <h2 className="editable-display mt-5 text-[2.25rem] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[3rem]">
                    Come see how the shelf looks today.
                  </h2>
                </div>
                <div>
                  <p className="text-[15px] leading-[1.75] text-white/70">
                    Browse the freshest listings, meet a few of the sellers, and get a feel for how {SITE_CONFIG.name} works before you ever create an account.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/classified" className="market-btn market-btn--light">
                      <span>Browse the shelf</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                    <Link href="/contact" className="market-btn" style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.5)' }}>
                      <span>Talk to us</span>
                      <ArrowUpRight className="market-btn__icon h-4 w-4" />
                    </Link>
                  </div>
                  <p className="mt-6 flex items-center gap-2 text-sm text-white/60">
                    <CheckCircle2 className="h-4 w-4 text-[var(--slot4-accent)]" />
                    No account needed to browse or search.
                  </p>
                </div>
              </div>
            </div>
          </EditableReveal>
        </section>
      </main>
    </EditableSiteShell>
  )
}
