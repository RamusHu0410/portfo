import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { getAchievement, onUnlock } from '../achievements'
import type { Achievement } from '../achievements'
import Icon from './Icon'

/** How long a card sits on screen before it slides back out. */
const HOLD_MS = 5200

type Toast = { key: number; achievement: Achievement }

let nextKey = 0

/**
 * The Steam-style corner pop-up: springs in from the bottom right the moment
 * an achievement is earned, holds, then slides out. Mounted once, in <App>.
 * Under reduced motion it only fades (MotionConfig in <App>).
 *
 * It floats over the page, so it takes the top elevation (Refactoring UI
 * §6.2.a); against the light page its dark face needs no border (§8.5.2).
 */
export default function AchievementToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []

    const stop = onUnlock((id) => {
      const achievement = getAchievement(id)
      if (!achievement) return

      const key = nextKey++
      setToasts((current) => [...current, { key, achievement }])
      timers.push(
        setTimeout(() => setToasts((current) => current.filter((t) => t.key !== key)), HOLD_MS),
      )
    })

    return () => {
      stop()
      for (const timer of timers) clearTimeout(timer)
    }
  }, [])

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col-reverse items-end gap-3 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map(({ key, achievement }) => (
          <motion.article
            key={key}
            layout
            initial={{ opacity: 0, x: 48, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 32, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="flex min-w-64 max-w-96 items-center gap-4 rounded-md bg-night py-3 pr-6 pl-3 text-night-ink shadow-5"
          >
            <span
              aria-hidden="true"
              className="ui-pop grid size-8 shrink-0 place-items-center rounded-full bg-accent text-paper"
              style={{ animationDelay: '180ms' }}
            >
              <Icon name={achievement.icon} size={16} />
            </span>

            <div className="min-w-0">
              <p className="kicker text-night-muted">Achievement unlocked</p>
              <p className="truncate text-lg leading-tight">{achievement.name}</p>
            </div>
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  )
}
