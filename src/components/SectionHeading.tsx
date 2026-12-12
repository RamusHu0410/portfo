import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import Reveal from './Reveal'

type SectionHeadingProps = {
  /** Shown as `[ 01 ]`. */
  index: string
  title: string
  /** The id that the section's `aria-labelledby` points at. */
  id: string
  /** A short line under the title. */
  children?: ReactNode
  /** Something on the right of the title row: a link, a count. */
  aside?: ReactNode
  className?: string
}

/**
 * A numbered section opening: `[ 01 ]` and the title, over a hairline that
 * draws itself across the page.
 */
export default function SectionHeading({
  index,
  title,
  id,
  children,
  aside,
  className = 'mb-12',
}: SectionHeadingProps) {
  const reduce = useReducedMotion()

  return (
    <Reveal y={16} className={className}>
      {/* Baseline-aligned, so the small number and the aside sit on the
          title's line rather than floating at its centre (Refactoring UI §4.4). */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <div className="flex items-baseline gap-4">
          <span className="meta shrink-0">[ {index} ]</span>
          <h2 id={id} className="text-3xl tracking-tight sm:text-4xl">
            {title}
          </h2>
        </div>
        {aside}
      </div>

      <motion.div
        aria-hidden="true"
        className="mt-4 h-px origin-left bg-rule-strong"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      />

      {children ? <div className="body-copy mt-6">{children}</div> : null}
    </Reveal>
  )
}
