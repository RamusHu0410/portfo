import type { ElementType, ReactNode } from 'react'

/**
 * The surfaces content sits on. Each is drawn in `styles/theme.css`.
 *
 *   card     the default: a lighter surface and the smallest shadow
 *   inset    pressed into the page, for quiet side notes and locked items
 *   feature  a card warmed toward brass at its foot, for a statement
 *   dark     a night band, for work with dark artwork (the Hanzo section)
 *
 * All four sit at the same elevation: a shadow says how high something is,
 * not how important it is (Refactoring UI §6.2).
 */
export type PanelVariant = 'card' | 'inset' | 'feature' | 'dark'

type PanelProps = {
  children: ReactNode
  className?: string
  variant?: PanelVariant
  as?: ElementType
  id?: string
  'aria-labelledby'?: string
}

export default function Panel({
  children,
  className = '',
  variant = 'card',
  as: Tag = 'div',
  ...rest
}: PanelProps) {
  return (
    <Tag className={`panel panel-${variant} ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
