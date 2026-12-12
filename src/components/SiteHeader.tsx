import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import Linkable from './Linkable'

/* --- Edit the site name and the top navigation here ---------------------- */

/** Also used for the browser tab title. */
export const WORDMARK = 'Ramus Hu'

/** Browser tab titles read `<page> · <TAB_TITLE>`, e.g. `Intro · Ramus Hu Portfolio`. */
export const TAB_TITLE = `${WORDMARK} Portfolio`

const WORDMARK_HREF = '/'

const NAV = [
  { label: 'Intro', href: '/' },
  { label: 'Music', href: '/music' },
  { label: 'STEM', href: '/stem' },
  { label: 'Achievements', href: '/achievements' },
]

/* ------------------------------------------------------------------------- */

/**
 * Sticks to the top. Transparent at rest; once the page scrolls it frosts
 * over and shows a hairline. The active page is underlined, and the underline
 * slides between links. A thin line along the bottom fills as you read.
 */
export default function SiteHeader() {
  const { scrollY, scrollYProgress } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })

  return (
    // Opaque paper once scrolled: a see-through bar over the dark Hanzo band
    // dropped the nav text to 3.9:1 (Refactoring UI §5.6). It then sits one
    // step above the page, outlined by a shadow rather than a rule (§6.2, §8.5.1).
    <header
      className={`ui-header-in sticky top-0 z-40 bg-paper transition-shadow duration-300 ${
        scrolled ? 'shadow-1' : ''
      }`}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-4 sm:px-12 lg:px-16">
        <Linkable
          href={WORDMARK_HREF}
          className="font-serif text-xl tracking-tight text-ink"
          linkedClassName="transition-colors hover:text-accent"
        >
          {WORDMARK}
        </Linkable>

        <nav aria-label="Main">
          <ul className="flex items-center gap-4 sm:gap-8">
            {NAV.map((item) => (
              <li key={item.label}>
                <NavLink to={item.href} end={item.href === '/'} className="navlink">
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive ? (
                        <motion.span
                          layoutId="nav-underline"
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-px h-px bg-ink"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <motion.div
        aria-hidden="true"
        className={`absolute inset-x-0 -bottom-px h-px origin-left bg-accent transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ scaleX: progress }}
      />
    </header>
  )
}
