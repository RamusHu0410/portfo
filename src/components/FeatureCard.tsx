import type { ReactNode } from 'react'
import Action from './Action'
import Panel from './Panel'

type FeatureCardProps = {
  /** Attribution under the quote. Omit to hide it. */
  cite?: ReactNode
  /** The button under the quote. Omit to hide it. */
  action?: { label: string; href: string; onClick?: () => void }
  /** Sits to the right of the button: a counter, a tally, a small note. */
  actionAside?: ReactNode
  /** The statement itself. */
  children: ReactNode
}

/** A pull quote: a large italic statement set off by a brass rule. */
export default function FeatureCard({ cite, action, actionAside, children }: FeatureCardProps) {
  return (
    <Panel variant="feature" as="figure" className="px-6 py-12 sm:p-16">
      {/* The quote mark, promoted from punctuation to an ornament (Refactoring UI §8.1). */}
      <span
        aria-hidden="true"
        className="ui-scroll-pop block h-12 origin-bottom-left font-serif text-7xl leading-none text-accent-soft select-none"
      >
        “
      </span>

      <blockquote className="max-w-3xl border-l-2 border-accent pl-6 text-2xl leading-snug text-ink italic sm:text-3xl sm:leading-snug">
        {children}
      </blockquote>

      {cite || action ? (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 pl-6">
          {cite ? <figcaption className="kicker">{cite}</figcaption> : null}
          {action ? (
            <div className="flex items-center gap-3 sm:ml-auto">
              {/* A statement's button is never the page's main action, so it
                  takes the secondary rank (§2.8). */}
              <Action
                label={action.label}
                href={action.href}
                onClick={action.onClick}
                variant="outline"
              />
              {actionAside}
            </div>
          ) : null}
        </div>
      ) : null}
    </Panel>
  )
}
