'use client'

import { useCallback, useEffect, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight, Images, X } from 'lucide-react'

/*
  Photo lightbox for classified listings. Renders as a compact "View photos"
  trigger button; the full gallery appears in a full-screen modal only when the
  user asks for it. Keyboard: ← → to page, Esc to close.
*/

export function EditableClassifiedGallery({
  images,
  title,
  variant = 'inline',
}: {
  images: string[]
  title: string
  variant?: 'inline' | 'block'
}) {
  const pool = images.filter(Boolean)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  const close = useCallback(() => setOpen(false), [])
  const next = useCallback(() => setIndex((i) => (i + 1) % pool.length), [pool.length])
  const prev = useCallback(() => setIndex((i) => (i - 1 + pool.length) % pool.length), [pool.length])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, close, next, prev])

  if (!pool.length) return null

  const trigger =
    variant === 'block' ? (
      <button
        type="button"
        onClick={() => {
          setIndex(0)
          setOpen(true)
        }}
        className="group relative flex aspect-[16/10] w-full items-end justify-start overflow-hidden rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-raised)] text-left"
      >
        <img src={pool[0]} alt={title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(20,23,21,0.55))]" />
        <span className="relative m-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-text)] backdrop-blur">
          <Images className="h-3.5 w-3.5" /> View all {pool.length} {pool.length === 1 ? 'photo' : 'photos'}
        </span>
      </button>
    ) : (
      <button
        type="button"
        onClick={() => {
          setIndex(0)
          setOpen(true)
        }}
        className="market-btn market-btn--ghost"
      >
        <Camera className="h-4 w-4" /> <span>View {pool.length} {pool.length === 1 ? 'photo' : 'photos'}</span>
      </button>
    )

  return (
    <>
      {trigger}
      {open ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`Photos of ${title}`}
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close photos"
            className="absolute right-5 top-5 z-20 flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/30"
          >
            <X className="h-4 w-4" /> Close
          </button>

          <div
            className="relative flex h-full w-full max-w-6xl flex-col items-center justify-center px-4 py-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex w-full flex-1 items-center justify-center">
              {pool.length > 1 ? (
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous photo"
                  className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              ) : null}

              <img
                key={pool[index]}
                src={pool[index]}
                alt={`${title} — photo ${index + 1} of ${pool.length}`}
                className="max-h-[75vh] w-auto max-w-full rounded-[var(--tk-radius)] object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]"
              />

              {pool.length > 1 ? (
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next photo"
                  className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:right-4"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : null}
            </div>

            {/* Counter + thumbnail rail */}
            <div className="mt-5 w-full">
              <p className="text-center text-[12px] font-medium text-white/70">
                {index + 1} / {pool.length}
              </p>
              {pool.length > 1 ? (
                <div className="mt-3 flex snap-x justify-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {pool.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      className={`relative h-14 w-20 shrink-0 snap-start overflow-hidden rounded-md border-2 transition ${
                        i === index ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
