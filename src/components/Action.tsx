import Icon, { type IconName } from './Icon'
import Linkable from './Linkable'

type ActionProps = {
  label: string
  /** Leave empty and the button still renders, it just is not clickable. */
  href: string
  variant?: 'solid' | 'outline'
  icon?: IconName
  className?: string
  /** Makes this a real <button> instead of a link. Ignored when `href` is set. */
  onClick?: () => void
}

/** A call to action: solid ink for the main one, an outline for the rest. */
export default function Action({
  label,
  href,
  variant = 'solid',
  icon,
  className = '',
  onClick,
}: ActionProps) {
  const base = `btn btn-${variant}`
  const content = (
    <>
      <span className="min-w-0 truncate">{label}</span>
      {icon ? <Icon name={icon} size={16} /> : null}
    </>
  )

  if (onClick && !href.trim()) {
    return (
      <button type="button" onClick={onClick} className={`${base} ${className}`}>
        {content}
      </button>
    )
  }

  return (
    <Linkable
      href={href}
      className={`${base} ${href.trim() ? '' : 'cursor-default'} ${className}`}
      as="span"
    >
      {content}
    </Linkable>
  )
}
