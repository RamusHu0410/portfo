import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Route, Routes, useLocation } from 'react-router-dom'
import AchievementToasts from './components/AchievementToasts'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import { useUnlockOnMount } from './achievements'
import AchievementsPage from './pages/AchievementsPage'
import IntroPage from './pages/IntroPage'
import MusicPage from './pages/MusicPage'
import NotFoundPage from './pages/NotFoundPage'
import StemPage from './pages/StemPage'

/** Each page starts at the top, once the last one has faded out. */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'instant' })
}

export default function App() {
  /* Simply arriving earns the first achievement. */
  useUnlockOnMount('welcome')
  const location = useLocation()

  return (
    // Visitors who ask for reduced motion keep fades but lose every movement.
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        {/* Small brass mark, tilted and tucked into the upper left. Ink comes from the theme.
            It sits behind the page and only where the margin is wide enough to hold it,
            so it never crosses the text (Refactoring UI §8.3.3). */}
        <div
          aria-hidden="true"
          className="ui-drift pointer-events-none fixed top-24 left-[4%] z-0 hidden aspect-square w-32 rotate-[14deg] bg-accent opacity-10 xl:block 2xl:w-48"
          style={{
            maskImage: 'url(/watermark.png)',
            WebkitMaskImage: 'url(/watermark.png)',
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
        {/* Above the routes, so it is subscribed before any page unlocks itself. */}
        <AchievementToasts />
        <SiteHeader />

        <div className="flex-1">
          {/* Pages fade and rise in; the old one fades out first. */}
          <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<IntroPage />} />
                <Route path="/music" element={<MusicPage />} />
                <Route path="/stem" element={<StemPage />} />
                <Route path="/achievements" element={<AchievementsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>

        <SiteFooter />
      </div>
    </MotionConfig>
  )
}
