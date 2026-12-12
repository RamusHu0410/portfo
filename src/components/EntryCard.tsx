import type { ReactNode } from 'react'
import Icon from './Icon'
import Linkable from './Linkable'
import Panel from './Panel'
import ParallaxImage from './ParallaxImage'
import TiltCard from './TiltCard'

/** A small chip. `href` empty = not a link. */
export type Tag = { label: string; href: string }

type EntryCardProps = {
  title: string
  /** Above the title in mono: a year, a venue, a status. */
  meta: string
  /** Makes the whole card clickable. Leave empty for no link. */
  href?: string
  tags?: Tag[]
  /** A link at the foot of the card. Omit to hide the row. */
  action?: { label: string; href: string }
  /** A still at the top of the card, e.g. a frame from a recording. */
  image?: { src: string; alt: string; /** Overlay a play mark (for recordings). */ play?: boolean }
  /** Featured layout: on wider screens the image sits beside the text. */
  wide?: boolean
  /** Lean toward the cursor in 3D (mouse only, never under reduced motion). */
  tilt?: boolean
  /** The blurb. */
  children: ReactNode
}

/**
 * One item in a grid: a piece, a recording, a project.
 *
 * Refactoring UI notes: the image, body and link are kept apart by space and
 * by the image's own edge, not by divider lines (§8.5.3); the link is the
 * tertiary rank, plain text with a softer arrow (§2.8.a, §2.7.1).
 */
export default function EntryCard({
  title,
  meta,
  href = '',
  tags = [],
  action,
  image,
  wide = false,
  tilt = false,
  children,
}: EntryCardProps) {
  const clickable = Boolean(href.trim())
  const sideBySide = wide && Boolean(image)

  const card = (
    <Panel
      as="article"
      className={`group flex h-full flex-col overflow-hidden ${
        sideBySide ? 'md:flex-row md:items-stretch' : ''
      } ${clickable ? 'lift' : ''}`}
    >
      {image ? (
        <figure
          className={`image-edge relative shrink-0 ${sideBySide ? 'md:w-1/2' : ''}`}
        >
          <ParallaxImage
            src={image.src}
            alt={image.alt}
            width={1280}
            height={720}
            className={`aspect-video ${sideBySide ? 'md:aspect-auto md:h-full md:min-h-64' : ''}`}
          />
          {clickable && image.play ? (
            <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
              <span className="ui-ring grid size-12 place-items-center rounded-full bg-surface text-ink shadow-3 transition-transform duration-300 ease-out-soft group-hover:scale-110">
                <Icon name="play" size={24} fill="currentColor" />
              </span>
            </span>
          ) : null}
        </figure>
      ) : null}

      <div className={`flex flex-1 flex-col p-6 sm:p-8 ${sideBySide ? 'md:justify-center' : ''}`}>
        <p className="meta">[ {meta} ]</p>

        <h3 className={`mt-3 ${wide ? 'text-3xl sm:text-4xl' : 'text-2xl'} tracking-tight`}>
          <Linkable
            href={href}
            linkedClassName="stretched transition-colors group-hover:text-accent-deep"
          >
            {title}
          </Linkable>
        </h3>

        <p className="body-copy mt-4">{children}</p>

        {tags.length > 0 ? (
          <ul className="relative z-2 mt-6 flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <li key={`${tag.label}-${i}`}>
                {/* A change of background sets a chip apart; it needs no border too (§8.5.2). */}
                <Linkable
                  href={tag.href}
                  className="inline-block rounded-full bg-sunk px-3 py-1 font-mono text-xs text-muted"
                  linkedClassName="transition-colors hover:text-ink"
                >
                  {tag.label}
                </Linkable>
              </li>
            ))}
          </ul>
        ) : null}

        {action ? (
          <>
            {/* Pins the link to the foot, so cards in one row line up. */}
            <span className={`block min-h-6 ${sideBySide ? '' : 'flex-1'}`} aria-hidden="true" />
            <div className="relative z-2 flex items-center">
              <Linkable
                href={action.href}
                className="inline-flex items-center gap-2 font-sans text-sm font-medium text-ink"
                linkedClassName="transition-colors hover:text-accent [&_svg]:text-muted [&_svg]:transition-transform [&:hover_svg]:translate-x-1"
              >
                {action.label}
                <Icon name="arrowRight" size={16} />
              </Linkable>
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  )

  return tilt ? <TiltCard className="h-full rounded-md">{card}</TiltCard> : card
}
