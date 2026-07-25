'use client'

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'

/*
  Scroll-reveal wrapper. Elements start hidden (via .editable-reveal in
  editable-global.css) and rise into place when they enter the viewport.
  `index` staggers siblings so a grid or column feels like one flowing gesture.

  The hidden state is only applied after mount so server-rendered content stays
  visible for users without JS / with reduced motion (the CSS also short-circuits
  the animation when prefers-reduced-motion is set).
*/

type EditableRevealProps = {
  children: ReactNode
  index?: number
  as?: ElementType
  className?: string
  style?: CSSProperties
  delay?: number
  once?: boolean
  threshold?: number
}

export function EditableReveal({
  children,
  index = 0,
  as: Tag = 'div',
  className = '',
  style,
  delay,
  once = true,
  threshold = 0.14,
}: EditableRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const node = ref.current
    if (!node) return

    if (typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) io.disconnect()
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [mounted, once, threshold])

  const staggerDelay = typeof delay === 'number' ? delay : Math.min(index, 8) * 90

  const combined = [
    mounted ? 'editable-reveal' : '',
    visible ? 'editable-reveal--in' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const combinedStyle: CSSProperties = {
    ...(style || {}),
    transitionDelay: mounted ? `${staggerDelay}ms` : undefined,
  }

  const Element = Tag as ElementType
  return (
    <Element ref={ref as never} className={combined} style={combinedStyle}>
      {children}
    </Element>
  )
}
