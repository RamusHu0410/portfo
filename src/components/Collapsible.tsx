import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'
import Icon from './Icon'
import Panel from './Panel'

type CollapsibleProps = {
  /** The header. Clicking it opens and closes the panel. */
  title: string
  /** A short note on the right of the header, such as a year range. Hidden on a phone. */
  aside?: string
  children: ReactNode
}

/**
 * A quiet panel folded down to its header until clicked. Under reduced
 * motion it fades instead of sliding.
 */
export default function Collapsible({ title, aside, children }: CollapsibleProps) {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const regionId = useId()
  // Clipped only while it slides, so a tooltip near the foot can float past
  // the panel once it is open. A motion value, so it also reaches the copy
  // that AnimatePresence keeps on screen while it closes.
  const overflow = useMotionValue('hidden')

  return (
    <Panel variant="inset">
      <h3>
        <button
          type="button"
          className="tl-head px-8 py-6 sm:px-12"
          aria-expanded={open}
          aria-controls={regionId}
          onClick={() => {
            overflow.set('hidden')
            setOpen(!open)
          }}
        >
          <span className="kicker">{title}</span>
          <span className="tl-head-aside">
            {/* Dropped on a phone, where the title needs the whole row. */}
            {aside ? (
              <span className="meta hidden whitespace-nowrap sm:inline" aria-hidden="true">
                [ {aside} ]
              </span>
            ) : null}
            <Icon name="chevronDown" size={16} />
          </span>
        </button>
      </h3>

      <div id={regionId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="body"
              style={{ overflow }}
              initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={() => overflow.set('visible')}
            >
              <div className="px-8 pb-8 sm:px-12 sm:pb-12">{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Panel>
  )
}
