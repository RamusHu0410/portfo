import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

type PortraitProps = {
  /** Path to the line-art PNG, e.g. `/portrait.png`. Black lines, transparent ground. */
  src: string
  /** Described for screen readers; the drawing is not decoration. */
  alt: string
  className?: string
}

/**
 * The line-drawn portrait on a round mount with a hairline ring. It drifts a
 * little against the page on scroll (not under reduced motion).
 *
 * The PNG is used as a mask rather than an image, so the ink takes its colour
 * from the theme: recolour it by changing `bg-ink` below. Make the file with
 * `scripts/sketch.py`.
 */
export default function Portrait({ src, alt, className = '' }: PortraitProps) {
  const frame = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [14, -14])

  const mask = {
    maskImage: `url(${src})`,
    WebkitMaskImage: `url(${src})`,
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
  } as const

  return (
    <div ref={frame} className={`aspect-square ${className}`} role="img" aria-label={alt}>
      <div className="relative h-full w-full rounded-full bg-surface shadow-1">
        <span className="absolute inset-[5%] rounded-full border border-rule" aria-hidden="true" />
        <motion.div
          className="absolute inset-[12%] bg-ink"
          style={reduce ? mask : { ...mask, y }}
        />
      </div>
    </div>
  )
}
