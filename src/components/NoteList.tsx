import { Children, cloneElement, isValidElement, type ReactNode } from 'react'
import Linkable from './Linkable'

/** A numbered list of short notes, kept apart by space rather than rules (Refactoring UI §8.5.3). */
export default function NoteList({ children }: { children: ReactNode }) {
  return (
    <ul className="space-y-6">
      {Children.map(children, (child, i) =>
        isValidElement<NoteProps>(child) ? cloneElement(child, { index: i + 1 }) : child,
      )}
    </ul>
  )
}

type NoteProps = {
  label: string
  /** Links the label. Leave empty for plain text. */
  href?: string
  /** Numbered by `NoteList`; you do not set this. */
  index?: number
  children: ReactNode
}

export function Note({ label, href = '', index, children }: NoteProps) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4">
        <Linkable
          href={href}
          className="kicker text-ink-soft"
          linkedClassName="transition-colors hover:text-accent"
        >
          {label}
        </Linkable>
        {index ? <span className="meta">[ {String(index).padStart(2, '0')} ]</span> : null}
      </div>
      <p className="mt-2 text-base text-ink">{children}</p>
    </li>
  )
}
