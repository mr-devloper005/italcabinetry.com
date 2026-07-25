'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent, MARKETPLACE_LABEL } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Footer — reference "mega text + menus + footnote" pattern.
  Marketplace discovery lives here (category column → /classified?category=<slug>).
  Profile is never surfaced.
*/

export function EditableFooter() {
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()
  const columns = globalContent.footer.columns

  return (
    <footer className="mt-24 bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      <div className="mx-auto w-full max-w-[var(--editable-container-large)] px-5 pt-20 sm:px-6 lg:px-10">
        {/* Mega tagline */}
        <div className="grid gap-10 border-b border-white/10 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
              {MARKETPLACE_LABEL} · {SITE_CONFIG.name}
            </p>
            <h2 className="editable-display mt-6 text-[3rem] font-medium leading-[0.95] tracking-[-0.03em] sm:text-[4.5rem] lg:text-[6rem]">
              {globalContent.footer.tagline}
            </h2>
          </div>
          <div className="max-w-md text-[15px] leading-[1.7] text-white/70 lg:justify-self-end">
            <p>{globalContent.footer.description}</p>
            <Link
              href="/classified"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition hover:border-[var(--slot4-accent)] hover:bg-[var(--slot4-accent)] hover:text-[var(--slot4-on-accent)]"
            >
              Enter the {MARKETPLACE_LABEL.toLowerCase()} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Columns */}
        <div className="grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[1.1fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[var(--slot4-accent-fill)]/15 ring-1 ring-[var(--slot4-accent-fill)]/35">
                <img src="/favicon.png?v=20260413" alt="" className="h-11 w-11 object-contain" />
              </span>
              <span className="editable-display text-xl font-semibold tracking-[-0.01em]">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-[14px] leading-7 text-white/60">
              {SITE_CONFIG.description}
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                {col.title}
              </h3>
              <div className="mt-5 grid gap-2.5">
                {col.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-white/75 transition hover:text-white"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </Link>
                ))}
                {col.title === 'Site' ? (
                  session ? (
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex text-left text-[14px] font-medium text-white/75 transition hover:text-white"
                    >
                      Logout
                    </button>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="text-[14px] font-medium text-white/75 transition hover:text-white"
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        className="text-[14px] font-medium text-white/75 transition hover:text-white"
                      >
                        Sign up
                      </Link>
                    </>
                  )
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-8 text-[12px] font-medium tracking-[0.06em] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} {SITE_CONFIG.name}. All rights reserved.</span>
          <span>{globalContent.footer.bottomNote}</span>
        </div>
      </div>
    </footer>
  )
}
