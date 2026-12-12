import Icon from './Icon'
import Linkable from './Linkable'

type Step = { label: string; href: string }

/**
 * The previous/next pair at the foot of every page; this keeps the wings
 * connected in a loop. Each page passes its own two steps.
 */
export default function PageNav({ prev, next }: { prev: Step; next: Step }) {
  return (
    <nav aria-label="Between pages" className="grid gap-4 sm:grid-cols-2">
      <Linkable
        href={prev.href}
        className="panel panel-card lift group flex items-center gap-4 px-6 py-6"
      >
        <Icon
          name="arrowLeft"
          size={16}
          className="text-muted transition-transform duration-300 ease-out-soft group-hover:-translate-x-1"
        />
        <span>
          <span className="kicker block">Previous</span>
          <span className="mt-1 block text-2xl tracking-tight">{prev.label}</span>
        </span>
      </Linkable>

      <Linkable
        href={next.href}
        className="panel panel-card lift group flex items-center justify-end gap-4 px-6 py-6 text-right"
      >
        <span>
          <span className="kicker block">Next</span>
          <span className="mt-1 block text-2xl tracking-tight">{next.label}</span>
        </span>
        <Icon
          name="arrowRight"
          size={16}
          className="text-muted transition-transform duration-300 ease-out-soft group-hover:translate-x-1"
        />
      </Linkable>
    </nav>
  )
}
