import { motion, useReducedMotion, type Transition, type Variants } from 'motion/react'
import type { ReactNode } from 'react'

/** The tags a reveal can render as. Fixed up front so the component never remounts. */
const TAGS = {
  div: motion.div,
  section: motion.section,
  header: motion.header,
  article: motion.article,
  ul: motion.ul,
  li: motion.li,
  figure: motion.figure,
} as const

type Tag = keyof typeof TAGS

/** A soft spring: settles quickly, no visible bounce, and can be interrupted. */
const REVEAL_SPRING: Transition = { type: 'spring', stiffness: 110, damping: 22, mass: 0.9 }

/** Fires a little before the element is fully on screen, and only once. */
const VIEWPORT = { once: true, margin: '0px 0px -8% 0px' } as const

type RevealProps = {
  children: ReactNode
  /** Milliseconds to wait after the element enters view. Use to stagger a grid. */
  delay?: number
  /** How far it rises, in px. */
  y?: number
  className?: string
  as?: Tag
  id?: string
  'aria-labelledby'?: string
  'aria-label'?: string
}

/**
 * Rises and fades its children in on a spring the first time they scroll into
 * view. Under reduced motion it renders in place with no animation.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  as = 'div',
  ...rest
}: RevealProps) {
  const reduce = useReducedMotion()
  const Comp = TAGS[as]

  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ ...REVEAL_SPRING, delay: delay / 1000 }}
      {...rest}
    >
      {children}
    </Comp>
  )
}

const GROUP: Variants = {
  hidden: {},
  shown: (stagger: number) => ({ transition: { staggerChildren: stagger, delayChildren: 0.05 } }),
}

const ITEM: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: REVEAL_SPRING },
}

/**
 * A list whose <RevealItem> children come in one after another when the group
 * scrolls into view.
 */
export function RevealGroup({
  children,
  className = '',
  as = 'div',
  stagger = 0.09,
  ...rest
}: {
  children: ReactNode
  className?: string
  as?: Tag
  /** Seconds between each child. */
  stagger?: number
  'aria-label'?: string
}) {
  const reduce = useReducedMotion()
  const Comp = TAGS[as]

  return (
    <Comp
      className={className}
      variants={GROUP}
      custom={stagger}
      initial={reduce ? false : 'hidden'}
      whileInView="shown"
      viewport={VIEWPORT}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export function RevealItem({
  children,
  className = '',
  as = 'div',
}: {
  children: ReactNode
  className?: string
  as?: Tag
}) {
  const Comp = TAGS[as]
  return (
    <Comp className={className} variants={ITEM}>
      {children}
    </Comp>
  )
}
