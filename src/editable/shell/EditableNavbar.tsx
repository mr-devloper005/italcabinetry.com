'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, LogIn, Menu, PlusCircle, Search, UserPlus, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Navbar — reference "island" pattern. No task links (marketplace discovery
  lives in the footer + home). Just: logo · About · Contact · search icon (→ /search)
  · auth actions. Mobile mirrors the same set.
*/

const PRIMARY_LINKS = globalContent.nav.primaryLinks

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-50">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--slot4-page-bg)_0%,color-mix(in_oklab,var(--slot4-page-bg)_82%,transparent)_78%,transparent_100%)]" />
      <div className="mx-auto w-full max-w-[var(--editable-container-large)] px-4 pt-4 sm:px-6 lg:px-8">
        <nav className="relative flex items-center gap-4 rounded-full border border-[var(--editable-border)] bg-[var(--editable-nav-bg)] px-3 py-2.5 shadow-[0_18px_60px_-30px_rgba(20,17,15,0.35)] backdrop-blur-xl sm:px-4">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 pl-1">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[var(--slot4-accent-fill)]/10 ring-1 ring-[var(--slot4-accent-fill)]/25 transition group-hover:bg-[var(--slot4-accent-fill)]/20">
              <img src="/favicon.png?v=20260413" alt="" className="h-9 w-9 object-contain" />
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="editable-display block max-w-[190px] truncate text-[15px] font-semibold leading-none tracking-[-0.01em]">
                {SITE_CONFIG.name}
              </span>
            </span>
          </Link>

          <div className="mx-auto hidden items-center gap-1 lg:flex">
            {PRIMARY_LINKS.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition ${
                    active
                      ? 'bg-[var(--slot4-page-text)] text-[var(--slot4-page-bg)]'
                      : 'text-[var(--slot4-page-text)] hover:bg-[var(--slot4-panel-bg)]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/search"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]"
            >
              <Search className="h-4 w-4" />
            </Link>

            {session ? (
              <>
                <Link href="/create" className="market-btn market-btn--solid hidden !py-2 !text-[13px] sm:inline-flex">
                  <PlusCircle className="h-4 w-4" /> <span>Post a listing</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-page-text)] sm:inline-flex"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-[var(--slot4-page-text)] transition hover:bg-[var(--slot4-panel-bg)] sm:inline-flex"
                >
                  <LogIn className="h-3.5 w-3.5" /> Login
                </Link>
                <Link href="/signup" className="market-btn market-btn--solid hidden !py-2 !text-[13px] sm:inline-flex">
                  <UserPlus className="h-4 w-4" /> <span>Join</span>
                  <ArrowUpRight className="market-btn__icon h-4 w-4" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] lg:hidden"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </div>

      {open ? (
        <div className="lg:hidden">
          <div className="mx-auto mt-3 w-full max-w-[var(--editable-container-large)] px-4 sm:px-6 lg:px-8">
            <div className="rounded-[var(--market-radius-lg)] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-4 shadow-[var(--editable-shadow-card)]">
              <div className="grid gap-1">
                {[{ label: 'Home', href: '/' }, ...PRIMARY_LINKS].map((item) => {
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                        active
                          ? 'bg-[var(--slot4-page-text)] text-[var(--slot4-page-bg)]'
                          : 'text-[var(--slot4-page-text)] hover:bg-[var(--slot4-panel-bg)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--editable-border)] pt-3">
                <Link
                  href="/search"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] px-3.5 py-2 text-[13px] font-medium"
                >
                  <Search className="h-4 w-4" /> Search
                </Link>
                {session ? (
                  <>
                    <Link
                      href="/create"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-3.5 py-2 text-[13px] font-semibold text-[var(--slot4-on-accent)]"
                    >
                      <PlusCircle className="h-4 w-4" /> Post a listing
                    </Link>
                    <button
                      onClick={() => {
                        logout()
                        setOpen(false)
                      }}
                      className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium text-[var(--slot4-muted-text)]"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] px-3.5 py-2 text-[13px] font-medium"
                    >
                      <LogIn className="h-4 w-4" /> Login
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-3.5 py-2 text-[13px] font-semibold text-[var(--slot4-on-accent)]"
                    >
                      <UserPlus className="h-4 w-4" /> Join
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
