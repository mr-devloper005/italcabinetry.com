import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { MARKETPLACE_LABEL } from '@/editable/content/global.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Sign up', description: pagesContent.auth.signup.metadataDescription })
}

const PERKS = [
  'Post listings in under a minute',
  'Free basic listings — no cut on sales',
  'Verified badge once ID + location check clears',
  'Direct message inbox, no gated contact',
]

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-[var(--editable-container-large)] items-center gap-14 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:px-10">
          <EditableReveal>
            <div className="rounded-[var(--market-radius-xl)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7 shadow-[var(--editable-shadow-lifted)] sm:p-9">
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                {MARKETPLACE_LABEL}
              </span>
              <h1 className="editable-display mt-3 text-[1.75rem] font-medium tracking-[-0.02em]">
                {pagesContent.auth.signup.formTitle}
              </h1>
              <EditableLocalSignupForm />
              <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">
                Already have an account?{' '}
                <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-[var(--slot4-accent)] underline-offset-4 hover:underline">
                  {pagesContent.auth.signup.loginCta} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </p>
            </div>
          </EditableReveal>

          <EditableReveal index={1}>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                <Sparkles className="h-3 w-3" /> {pagesContent.auth.signup.badge}
              </span>
              <h2 className="editable-display mt-6 max-w-xl text-balance text-[2.5rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4rem]">
                {pagesContent.auth.signup.title}
              </h2>
              <p className="mt-6 max-w-lg text-[1.0625rem] leading-[1.7] text-[var(--slot4-muted-text)]">
                {pagesContent.auth.signup.description}
              </p>
              <ul className="mt-8 space-y-3">
                {PERKS.map((perk) => (
                  <li key={perk} className="flex items-start gap-3 text-[14px] leading-6 text-[var(--slot4-page-text)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--slot4-accent)]" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </EditableReveal>
        </section>
      </main>
    </EditableSiteShell>
  )
}
