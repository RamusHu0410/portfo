import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import type { CSSProperties } from 'react'
import { useRef } from 'react'
import { SKETCH } from '../sketchStrokes'

type SketchPortraitProps = {
  /** Described for screen readers; the drawing is not decoration. */
  alt: string
  className?: string
}

/** The drawing's box inside the source file's 1000x360 space, with a little margin. */
const VIEWBOX = '595 52 340 260'

/**
 * How many times faster than the original tracing the drawing plays. At 1 it
 * takes about 7s; at 2.5 about 3s. Raise it to speed up, lower it to slow down.
 */
const SPEED = 2.5

/**
 * The line drawing of Ramus at the piano, on the same round mount as
 * <Portrait>. When it first comes into view it draws itself stroke by stroke,
 * in the order it was traced, and drifts a little against the page on scroll.
 * Under reduced motion it shows the finished drawing and stays put.
 *
 * The strokes take the theme's colours (`text-ink`, `text-muted`), and the
 * drawing animation lives in theme.css under "Sketch portrait".
 */
export default function SketchPortrait({ alt, className = '' }: SketchPortraitProps) {
  const frame = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(frame, { once: true, amount: 0.4 })
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [14, -14])

  return (
    <div ref={frame} className={`aspect-square ${className}`} role="img" aria-label={alt}>
      <div className="relative h-full w-full rounded-full bg-surface shadow-1">
        <span className="absolute inset-[5%] rounded-full border border-rule" aria-hidden="true" />
        <motion.svg
          viewBox={VIEWBOX}
          className={`sketch absolute inset-[10%] h-[80%] w-[80%] ${inView || reduce ? 'is-drawing' : ''}`}
          style={reduce ? undefined : { y }}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {SKETCH.map((group) => (
            <g
              key={`${group.tone}-${group.width}`}
              className={group.tone === 'ink' ? 'text-ink' : 'text-muted'}
              stroke="currentColor"
              strokeWidth={group.width}
              strokeOpacity={group.tone === 'ink' ? 1 : 0.55}
            >
              {group.strokes.map(([d, duration, delay], i) => (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  className="sketch-stroke"
                  style={
                    { '--t': `${duration / SPEED}s`, '--d': `${delay / SPEED}s` } as CSSProperties
                  }
                />
              ))}
            </g>
          ))}
        </motion.svg>
      </div>
    </div>
  )
}
