import { useInView, useReducedMotion } from 'motion/react'
import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import { FIGURE, FIGURE_VIEWBOX, GESTURE_PIVOT, type Part, type Weight } from '../heroFigureArt'

/**
 * The settings for the hero illustration. Change the look here.
 *
 * Stroke widths are in the drawing's own units (it is 380 wide), so they scale
 * with it: at the hero's desktop width a width of 2 renders at about 1.9px.
 */
const FIGURE_STYLE = {
  /** The only colour the drawing uses. */
  color: '#000000',
  /** How wide the figure renders. Its height follows (about 1.25 times the width). */
  width: 'clamp(15rem, 30vw, 23rem)',
  /** A grey behind the hair, as the drawing's black at this opacity; 0 leaves it out. */
  hairShade: 0,
  /** Base width of each kind of line. */
  stroke: { silhouette: 2.1, clothing: 1.45, features: 1.15, detail: 0.85 } satisfies Record<Weight, number>,
  /** Darkness of each kind of line; pressed stretches read darker where layers overlap. */
  opacity: { silhouette: 1, clothing: 0.85, features: 1, detail: 0.55 } satisfies Record<Weight, number>,
  /**
   * Pen pressure. Over a part's press stretch, these layers are drawn on top of
   * the base line, each wider and starting a little further in, so the line
   * swells toward the middle of the stretch and thins out at its ends.
   * `inset` is the fraction of the stretch trimmed from each end.
   */
  press: [
    { scale: 1.2, inset: 0 },
    { scale: 1.4, inset: 0.15 },
    { scale: 1.6, inset: 0.3 },
  ],
  /**
   * The intro: dots scattered at random over the drawing's whole frame fly in
   * and gather on its lines, right to left, and the lines take over from them.
   */
  dots: {
    /** At most this many dots; fewer if the lines are short. */
    count: 1400,
    /** Radius of a dot, in the drawing's units. */
    radius: 1.25,
    /** Seconds a dot takes to fly from its scattered place to the line. */
    travelSeconds: 1.7,
    /** Seconds between the first dots setting off (on the right) and the last (on the left). */
    sweepSeconds: 0.9,
    /** Seconds all the dots sit scattered across the frame before they start to move. */
    holdSeconds: 0.5,
  },
  /** Seconds one cycle of the hand's idle lift takes; 0 turns it off. */
  idleSeconds: 6,
}

type HeroFigureProps = {
  /** Described for screen readers; the drawing is not decoration. */
  alt: string
  className?: string
}

/** Points along an M/L/Q path, about every `step` units. */
function sample(d: string, step: number) {
  const tok = d.match(/[MLQ]|-?\d+(\.\d+)?/g) ?? []
  const pts: [number, number][] = []
  let i = 0
  let cx = 0
  let cy = 0
  const n = () => Number(tok[i++])
  while (i < tok.length) {
    const c = tok[i++]
    if (c === 'M') {
      cx = n()
      cy = n()
      pts.push([cx, cy])
    } else if (c === 'L' || c === 'Q') {
      const [qx, qy] = c === 'Q' ? [n(), n()] : [0, 0]
      const x = n()
      const y = n()
      const len = Math.hypot(x - cx, y - cy)
      const k = Math.max(1, Math.round(len / step))
      for (let j = 1; j <= k; j++) {
        const t = j / k
        const u = 1 - t
        pts.push(
          c === 'Q'
            ? [u * u * cx + 2 * u * t * qx + t * t * x, u * u * cy + 2 * u * t * qy + t * t * y]
            : [cx + (x - cx) * t, cy + (y - cy) * t],
        )
      }
      cx = x
      cy = y
    }
  }
  return pts
}

/** A fixed sequence of numbers in [0, 1): the scatter looks random but is the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

/**
 * The intro, worked out once. Every stroke is sampled into points along it;
 * each point gets a dot that starts somewhere at random in the drawing's frame.
 * All the dots appear together, scattered, and hold there; then the sweep runs
 * right to left: a stroke's dots set off when it reaches the stroke's right
 * end, and the stroke's line fades in as they land.
 */
const INTRO = (() => {
  const [x0, y0, w, h] = FIGURE_VIEWBOX.split(' ').map(Number)
  const { count, travelSeconds, sweepSeconds, holdSeconds } = FIGURE_STYLE.dots
  const all = FIGURE.flatMap((g) => [...(g.texture ?? []), ...g.parts, ...(g.gesture ?? [])])
  const fine = all.map((part) => sample(part[1], 2))
  const total = fine.reduce((s, p) => s + p.length * 2, 0)
  const step = Math.max(4, total / count) // spacing between dots along the lines
  const rand = seeded(20260410)
  const dots: { x: number; y: number; dx: number; dy: number; d: number; f: number }[] = []
  const lineDelay = new Map<Part, number>()
  all.forEach((part, k) => {
    const pts = fine[k]
    const right = Math.max(...pts.map((p) => p[0]))
    const start = holdSeconds + ((x0 + w - right) / w) * sweepSeconds
    lineDelay.set(part, start + travelSeconds * 0.7)
    const every = Math.max(1, Math.round(step / 2))
    for (let j = 0; j < pts.length; j += every) {
      const [x, y] = pts[j]
      const d = start + rand() * 0.25
      dots.push({ x, y, dx: x0 + rand() * w - x, dy: y0 + rand() * h - y, d, f: d + travelSeconds * 0.85 })
    }
  })
  const seconds = holdSeconds + sweepSeconds + 0.25 + travelSeconds + 0.5
  return { dots, lineDelay, seconds }
})()

/** One ink stroke: the base line, plus its pressure layers if it has a press stretch. */
function Line({ part }: { part: Part }) {
  const [weight, d, press] = part
  const width = FIGURE_STYLE.stroke[weight]
  const delay = { '--d': `${INTRO.lineDelay.get(part) ?? 0}s` } as CSSProperties
  return (
    <g strokeOpacity={FIGURE_STYLE.opacity[weight]}>
      <path d={d} className="hero-line" strokeWidth={width} style={delay} />
      {press &&
        FIGURE_STYLE.press.map(({ scale, inset }) => {
          const span = press[1] - press[0]
          const from = press[0] + span * inset
          const length = span * (1 - 2 * inset)
          return (
            <path
              key={scale}
              d={d}
              pathLength={1}
              className="hero-line"
              strokeWidth={width * scale}
              strokeDasharray={`${length} 2`}
              strokeDashoffset={-from}
              style={delay}
            />
          )
        })}
    </g>
  )
}

/**
 * A half-length ink illustration of Ramus for the Intro hero: black strokes on a
 * transparent ground, the hair filled with short strokes, presenting the page
 * with his right hand.
 *
 * When it first comes into view, dots scattered at random across its frame fly
 * together, right to left, and gather on its lines; each line fades in as its
 * dots land, and the dots fade out into it. Once the drawing is whole the dots
 * are removed, and the presenting hand lifts and settles very slightly on a
 * slow loop. Under reduced motion it shows the finished drawing, with no dots,
 * and stays still. The drawing itself is in src/heroFigureArt.ts; the animation
 * CSS is in theme.css under "Hero figure".
 */
export default function HeroFigure({ alt, className = '' }: HeroFigureProps) {
  const svg = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(svg, { once: true, amount: 0.3 })
  const [assembled, setAssembled] = useState(false)
  const playing = inView && !reduce && !assembled

  // Drop the dots once they have all landed.
  useEffect(() => {
    if (!inView || reduce) return
    const timer = window.setTimeout(() => setAssembled(true), INTRO.seconds * 1000)
    return () => window.clearTimeout(timer)
  }, [inView, reduce])

  return (
    <svg
      ref={svg}
      viewBox={FIGURE_VIEWBOX}
      role="img"
      aria-label={alt}
      className={`hero-figure block h-auto max-w-full ${inView || reduce ? 'is-drawing' : ''} ${className}`}
      style={
        {
          width: FIGURE_STYLE.width,
          color: FIGURE_STYLE.color,
          '--idle': `${FIGURE_STYLE.idleSeconds}s`,
          '--idle-delay': `${INTRO.seconds}s`,
          '--travel': `${FIGURE_STYLE.dots.travelSeconds}s`,
          '--pivot': `${GESTURE_PIVOT[0]}px ${GESTURE_PIVOT[1]}px`,
        } as CSSProperties
      }
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {FIGURE.map((group) => (
        <g key={group.id} data-part={group.id}>
          {group.shade && FIGURE_STYLE.hairShade > 0 && (
            <path
              d={group.shade}
              className="hero-shade"
              fill="currentColor"
              stroke="none"
              style={{ '--o': FIGURE_STYLE.hairShade, '--d': `${INTRO.seconds * 0.6}s` } as CSSProperties}
            />
          )}
          {group.texture && (
            <g data-part={`${group.id}-texture`}>
              {group.texture.map((part, i) => (
                <Line key={i} part={part} />
              ))}
            </g>
          )}
          {group.parts.map((part, i) => (
            <Line key={i} part={part} />
          ))}
          {group.gesture && (
            <g className={FIGURE_STYLE.idleSeconds ? 'hero-figure-gesture' : undefined}>
              {group.gesture.map((part, i) => (
                <Line key={i} part={part} />
              ))}
            </g>
          )}
        </g>
      ))}
      {playing && (
        <g className="hero-dots" fill="currentColor" stroke="none" aria-hidden="true">
          {INTRO.dots.map((dot, i) => (
            <circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={FIGURE_STYLE.dots.radius}
              style={
                { '--x': `${dot.dx}px`, '--y': `${dot.dy}px`, '--d': `${dot.d}s`, '--f': `${dot.f}s` } as CSSProperties
              }
            />
          ))}
        </g>
      )}
    </svg>
  )
}
