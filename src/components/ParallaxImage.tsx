import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

type ParallaxImageProps = {
  src: string
  alt: string
  width: number
  height: number
  /** Sizing for the frame, e.g. an aspect ratio. The image fills it. */
  className?: string
  imgClassName?: string
  /** How far the image drifts against the page, in px each way. */
  strength?: number
}

/**
 * An image that drifts a little slower than the page as it scrolls past, and
 * leans in slightly when its card (a `group`) is hovered. Under reduced
 * motion it is a still image.
 */
export default function ParallaxImage({
  src,
  alt,
  width,
  height,
  className = '',
  imgClassName = '',
  strength = 18,
}: ParallaxImageProps) {
  const frame = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength])

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div className="h-full w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.035]">
        <motion.img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover ${imgClassName}`}
          // Scaled up so the drift never shows an edge, even in a short frame.
          style={reduce ? undefined : { y, scale: 1.14 }}
        />
      </div>
    </div>
  )
}
