import { useState } from 'react'
import { ACHIEVEMENTS, resetAchievements, useUnlocked } from '../achievements'
import type { Achievement } from '../achievements'
import Action from '../components/Action'
import Headline from '../components/Headline'
import Icon from '../components/Icon'
import Page from '../components/Page'
import PageNav from '../components/PageNav'
import Panel from '../components/Panel'
import Reveal, { RevealGroup, RevealItem } from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'

/** One card in the case. Locked cards keep both the glyph and the how-to hidden. */
function AchievementCard({
  achievement,
  unlocked,
  index,
}: {
  achievement: Achievement
  unlocked: boolean
  index: number
}) {
  return (
    <Panel
      variant={unlocked ? 'card' : 'inset'}
      className="group flex h-full items-start gap-4 p-6"
    >
      <span
        aria-hidden="true"
        className={`ui-glyph grid size-12 shrink-0 place-items-center rounded-full ${
          unlocked
            ? 'bg-ink text-paper'
            : 'border border-dashed border-rule-strong text-muted'
        }`}
      >
        {/* The glyph springs in when it is earned; a sealed "?" wiggles when hovered. */}
        {unlocked ? (
          <Icon name={achievement.icon} size={24} className="ui-pop" />
        ) : (
          <span className="ui-wiggle inline-block font-mono text-base leading-none">?</span>
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-2xl tracking-tight">{achievement.name}</h3>
          <span className="meta">[ {String(index + 1).padStart(2, '0')} ]</span>
        </div>

        <p
          className={`kicker mt-2 flex items-center gap-2 ${unlocked ? 'text-accent' : ''}`}
        >
          {unlocked && <Icon name="check" size={12} strokeWidth={2} />}
          {unlocked ? 'Completed' : 'Locked'}
        </p>

        <p className="body-copy mt-3 text-base">
          {unlocked ? (
            achievement.how
          ) : (
            <span className="text-muted italic">Still sealed. Find it yourself.</span>
          )}
        </p>
      </div>
    </Panel>
  )
}

/**
 * Clearing is irreversible, so it asks once before it does it. Nothing to clear
 * means nothing is shown; an empty case needs no button.
 */
function ClearAchievements({ earned }: { earned: number }) {
  const [asking, setAsking] = useState(false)

  if (earned === 0) return null

  return (
    <Reveal className="mt-12">
      <Panel
        variant="inset"
        className="flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="kicker">Clear achievements</h2>
          <p className="body-copy mt-2 text-base">
            {earned === 1 ? 'Locks it again' : `Locks all ${earned} of them again`} and forgets
            this visit, so the case can be found from the start. This cannot be undone.
          </p>
        </div>

        {asking ? (
          <div className="ui-rise flex flex-wrap items-center gap-3">
            <Action
              label="Yes, clear them"
              href=""
              variant="solid"
              onClick={() => {
                resetAchievements()
                setAsking(false)
              }}
            />
            <Action label="Keep them" href="" variant="outline" onClick={() => setAsking(false)} />
          </div>
        ) : (
          <Action
            label="Clear achievements"
            href=""
            variant="outline"
            className="ui-rise"
            onClick={() => setAsking(true)}
          />
        )}
      </Panel>
    </Reveal>
  )
}

/** The achievements case: what has been found, and what is still hidden. */
export default function AchievementsPage() {
  const unlocked = useUnlocked()
  const earned = ACHIEVEMENTS.filter((a) => unlocked.includes(a.id)).length

  return (
    <Page title="Achievements">
      <header>
        <Reveal y={12}>
          <p className="meta">[ The Case ]</p>
        </Reveal>

        <Headline text="Achievements" className="display mt-6" />

        <Reveal delay={250} y={16}>
          <p className="lede mt-6 max-w-2xl">Small things found while wandering the file.</p>
        </Reveal>
      </header>

      <section aria-labelledby="case-heading" className="mt-24">
        <SectionHeading
          index="01"
          id="case-heading"
          title="Found so far"
          aside={
            <span className="meta">
              [ {earned} / {ACHIEVEMENTS.length} unlocked ]
            </span>
          }
        />

        {/* A thin bar of how much of the case is found. */}
        <Reveal className="mb-8">
          <div className="h-1 overflow-hidden rounded-full bg-sunk">
            <div
              className="ui-shimmer h-full rounded-full bg-accent transition-[width] duration-700 ease-out-soft"
              style={{ width: `${(earned / ACHIEVEMENTS.length) * 100}%` }}
            />
          </div>
        </Reveal>

        <RevealGroup className="grid gap-6 md:grid-cols-2" stagger={0.07}>
          {ACHIEVEMENTS.map((achievement, index) => (
            <RevealItem key={achievement.id} className="h-full">
              <AchievementCard
                achievement={achievement}
                unlocked={unlocked.includes(achievement.id)}
                index={index}
              />
            </RevealItem>
          ))}
        </RevealGroup>

        <ClearAchievements earned={earned} />
      </section>

      <div className="mt-32">
        <PageNav prev={{ label: 'STEM', href: '/stem' }} next={{ label: 'Intro', href: '/' }} />
      </div>
    </Page>
  )
}
