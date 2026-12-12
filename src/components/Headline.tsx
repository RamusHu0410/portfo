import { motion, useReducedMotion, type Variants } from 'motion/react'

const LINE: Variants = {
  hidden: {},
  shown: (delay: number) => ({ transition: { staggerChildren: 0.07, delayChildren: delay } }),
}

const WORD: Variants = {
  hidden: { y: '110%', opacity: 0 },
  shown: { y: '0%', opacity: 1, transition: { type: 'spring', stiffness: 140, damping: 20 } },
}

type HeadlineProps = {
  text: string
  as?: 'h1' | 'h2'
  className?: string
  /** Seconds before the first word starts. */
  delay?: number
}

/**
 * A heading whose words rise into place one after another on page load.
 * Screen readers get the whole text at once; under reduced motion it is
 * simply there.
 */
export default function Headline({ text, as = 'h1', className = '', delay = 0.1 }: HeadlineProps) {
  const reduce = useReducedMotion()
  const Tag = as === 'h1' ? motion.h1 : motion.h2
  const words = text.split(' ')

  return (
    <Tag
      className={className}
      aria-label={text}
      variants={LINE}
      custom={delay}
      initial={reduce ? false : 'hidden'}
      animate="shown"
    >
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          {/* The mask: words rise from below its lower edge. */}
          <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
            <motion.span className="inline-block" variants={WORD}>
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  )
}
