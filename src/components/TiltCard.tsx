import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/** True on devices with a mouse or trackpad, kept in step if that changes. */
function useFinePointer() {
  const [fine, setFine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(FINE_POINTER).matches,
  )

  useEffect(() => {
    const query = window.matchMedia(FINE_POINTER)
    const update = () => setFine(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return fine
}

const SPRING = { stiffness: 180, damping: 18, mass: 0.6 }

type TiltCardProps = {
  children: ReactNode
  className?: string
  /** Largest tilt, in degrees. */
  max?: number
  /** A soft light that follows the cursor across the card. */
  glare?: boolean
}

/**
 * Leans toward the cursor in 3D on a spring, and settles back when it leaves.
 * Only with a mouse or trackpad, and never under reduced motion; everywhere
 * else it is a plain wrapper.
 */
export default function TiltCard({ children, className = '', max = 5, glare = true }: TiltCardProps) {
  const reduce = useReducedMotion()
  const fine = useFinePointer()
  const active = fine && !reduce

  // Pointer position across the card, -0.5 to 0.5 on each axis.
  const px = useMotionValue(0)
  const py = useMotionValue(0)

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), SPRING)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), SPRING)

  const lightX = useTransform(px, [-0.5, 0.5], ['0%', '100%'])
  const lightY = useTransform(py, [-0.5, 0.5], ['0%', '100%'])
  const light = useMotionTemplate`radial-gradient(420px circle at ${lightX} ${lightY}, rgb(255 255 255 / 0.16), transparent 55%)`
  const lightOpacity = useSpring(0, SPRING)

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!active || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width - 0.5)
    py.set((event.clientY - rect.top) / rect.height - 0.5)
    lightOpacity.set(1)
  }

  function onPointerLeave() {
    px.set(0)
    py.set(0)
    lightOpacity.set(0)
  }

  if (!active) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={`relative ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
      {glare ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-3 rounded-[inherit] mix-blend-soft-light"
          style={{ background: light, opacity: lightOpacity }}
        />
      ) : null}
    </motion.div>
  )
}
