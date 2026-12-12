import type { ReactNode } from 'react'
import Icon, { type IconName } from './Icon'
import Linkable from './Linkable'
import Panel from './Panel'
import TiltCard from './TiltCard'

type DossierCardProps = {
  icon: IconName
  eyebrow: string
  title: string
  /** Makes the whole card clickable. Leave empty for no link. */
  href?: string
  /** The link at the foot of the card. Omit to hide it. */
  action?: { label: string; href: string }
  /** The blurb. */
  children: ReactNode
}

/** A large signpost card: a glyph, a label, a title, a blurb, one way onward. */
export default function DossierCard({
  icon,
  eyebrow,
  title,
  href = '',
  action,
  children,
}: DossierCardProps) {
  const clickable = Boolean(href.trim())

  return (
    <TiltCard className="h-full rounded-md" max={4}>
      <Panel
        as="article"
        className={`group flex h-full flex-col p-8 sm:p-12 ${clickable ? 'lift' : ''}`}
      >
        <div className="flex items-center justify-between">
          {/* A 24 px icon set in a shape, not blown up (Refactoring UI §7.3.1). */}
          <span className="ui-glyph ui-glyph-turn grid size-12 place-items-center rounded-full bg-sunk text-accent transition-colors duration-300 group-hover:bg-ink group-hover:text-paper">
            <Icon name={icon} size={24} />
          </span>
          <p className="kicker">{eyebrow}</p>
        </div>

        <h3 className="mt-12 text-4xl tracking-tight sm:text-5xl">
          <Linkable href={href} linkedClassName="stretched">
            {title}
          </Linkable>
        </h3>

        <div className="body-copy mt-4 flex-1">{children}</div>

        {action ? (
          // Set off by space, not a rule (§8.5.3); the arrow sits a step
          // softer than its label (§2.7.1).
          <div className="relative z-2 mt-8 flex items-center justify-between">
            <Linkable
              href={action.href}
              className="font-sans text-sm font-medium text-ink"
              linkedClassName="transition-colors hover:text-accent"
            >
              {action.label}
            </Linkable>
            <span className="grid size-8 place-items-center rounded-full bg-sunk text-muted transition-all duration-300 ease-out-soft group-hover:translate-x-1 group-hover:bg-ink group-hover:text-paper">
              <Icon name="arrowRight" size={16} />
            </span>
          </div>
        ) : null}
      </Panel>
    </TiltCard>
  )
}
