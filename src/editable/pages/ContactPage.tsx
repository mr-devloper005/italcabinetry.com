'use client'

import { Clock3, MapPin, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { getFactoryState } from '@/design/factory/get-factory-state'
import { getProductKind } from '@/design/factory/get-product-kind'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { MARKETPLACE_LABEL } from '@/editable/content/global.content'

/*
  Contact page. Form (EditableContactLeadForm) is NOT touched — only the
  surrounding page shell + support lanes are redesigned.
*/

function getLanes(_kind: ReturnType<typeof getProductKind>) {
  return [
    {
      icon: MessageSquare,
      title: 'Buyer questions',
      body: `Trouble reaching a seller, unsure about a listing, or want to report something off? Drop us the URL and a short note.`,
    },
    {
      icon: Sparkles,
      title: 'Seller support',
      body: `Help setting up your first listing, getting verified, or making sense of category placement.`,
    },
    {
      icon: ShieldCheck,
      title: 'Trust & safety',
      body: `Report a suspicious listing or user. Every report reaches a person on the team within one working day.`,
    },
  ]
}

const CONTACT_DETAILS = [
  { icon: Clock3, label: 'Response',  value: 'Within one working day' },
  { icon: MapPin, label: 'Location',  value: 'Independently operated · global reach' },
]

export default function ContactPage() {
  const { recipe } = getFactoryState()
  const productKind = getProductKind(recipe)
  const lanes = getLanes(productKind)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 pt-16 sm:px-6 sm:pt-24 lg:px-10">
          <EditableReveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
              {pagesContent.contact.eyebrow}
            </span>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className="editable-display mt-6 max-w-3xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.25rem] lg:text-[4rem]">
              {pagesContent.contact.title}
            </h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-6 max-w-2xl text-[1.0625rem] leading-[1.65] text-[var(--slot4-muted-text)] sm:text-[1.125rem]">
              {pagesContent.contact.description}
            </p>
          </EditableReveal>
        </section>

        <section className="mx-auto max-w-[var(--editable-container-large)] px-5 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            {/* Lanes + details */}
            <div className="space-y-4">
              {lanes.map((lane, i) => (
                <EditableReveal key={lane.title} index={i}>
                  <div className="rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-6">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]">
                      <lane.icon className="h-5 w-5" />
                    </span>
                    <h2 className="editable-display mt-5 text-[1.25rem] font-medium tracking-[-0.015em]">{lane.title}</h2>
                    <p className="mt-3 text-[14px] leading-7 text-[var(--slot4-muted-text)]">{lane.body}</p>
                  </div>
                </EditableReveal>
              ))}

              <EditableReveal index={lanes.length}>
                <div className="rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                    Direct details
                  </p>
                  <div className="mt-5 divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
                    {CONTACT_DETAILS.map((row) => (
                      <div key={row.label} className="flex items-center gap-3 py-3.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-surface-bg)] text-[var(--slot4-accent)]">
                          <row.icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                            {row.label}
                          </p>
                          <p className="truncate text-sm font-medium text-[var(--slot4-page-text)]">{row.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </EditableReveal>
            </div>

            {/* Form — untouched */}
            <EditableReveal index={1}>
              <div className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7 shadow-[var(--editable-shadow-card)] sm:p-9">
                <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                  {MARKETPLACE_LABEL} · Support
                </span>
                <h2 className="editable-display mt-4 text-[1.75rem] font-medium tracking-[-0.02em]">
                  {pagesContent.contact.formTitle}
                </h2>
                <EditableContactLeadForm />
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
