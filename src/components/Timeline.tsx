import { useEffect, useId, useRef, useState } from 'react'
import Collapsible from './Collapsible'

export type TimelineEntry = {
  /** What the timeline lists. */
  name: string
  /** The line its tooltip adds, such as a ranking or a role. */
  detail?: string
  /** Every year it was earned, as written. It is listed under each one. */
  years: string[]
}

type TimelineProps = {
  /** The header. Clicking it opens and closes the timeline. */
  title: string
  entries: TimelineEntry[]
}

/**
 * A quiet panel that keeps a year-by-year timeline folded away until its
 * header is clicked. Newest year first. Each name shows its detail and dates
 * in a small tooltip on hover, keyboard focus or tap; screen readers get the
 * same text as the name's description.
 */
export default function Timeline({ title, entries }: TimelineProps) {
  const years = [...new Set(entries.flatMap((entry) => entry.years))].sort(
    (a, b) => Number(b) - Number(a),
  )
  const span = years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : years[0]

  return (
    <Collapsible title={title} aside={span}>
      <YearList years={years} entries={entries} />
    </Collapsible>
  )
}

/** Which tooltip shows, and whether a click or tap pinned it there. */
type Tip = { key: string; pinned: boolean } | null

/**
 * One tooltip at a time. Hover and focus show it; leaving or tabbing away
 * hides it unless a click or tap pinned it. Escape, or a press anywhere
 * outside the names, closes it.
 */
function YearList({ years, entries }: { years: string[]; entries: TimelineEntry[] }) {
  const [tip, setTip] = useState<Tip>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const baseId = useId()
  const anyOpen = tip !== null

  useEffect(() => {
    if (!anyOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTip(null)
    }
    const onPointerDown = (event: PointerEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('.tl-anchor') : null
      if (!anchor || !listRef.current?.contains(anchor)) setTip(null)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [anyOpen])

  const show = (key: string) =>
    setTip((cur) => (cur?.key === key ? cur : { key, pinned: false }))
  const leave = (key: string) =>
    setTip((cur) => (cur?.key === key && !cur.pinned ? null : cur))
  const close = (key: string) => setTip((cur) => (cur?.key === key ? null : cur))
  const toggle = (key: string) =>
    setTip((cur) => (cur?.key === key && cur.pinned ? null : { key, pinned: true }))

  return (
    <ol ref={listRef} className="tl">
      {years.map((year) => (
        <li key={year} className="tl-year">
          <h4 className="tl-year-label">{year}</h4>

          <ul>
            {entries
              .filter((entry) => entry.years.includes(year))
              .map((entry, i) => {
                const key = `${year}-${i}`
                const tipId = `${baseId}-${key}`

                return (
                  <li key={key} className="tl-item">
                    <span
                      className="tl-anchor"
                      data-open={tip?.key === key || undefined}
                      // A finger has no hover; a tap goes through onClick instead.
                      onPointerEnter={(event) => {
                        if (event.pointerType !== 'touch') show(key)
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType !== 'touch') leave(key)
                      }}
                    >
                      <button
                        type="button"
                        className="tl-name"
                        aria-describedby={tipId}
                        onFocus={() => show(key)}
                        onBlur={() => close(key)}
                        onClick={() => toggle(key)}
                      >
                        {entry.name}
                      </button>

                      <span id={tipId} role="tooltip" className="tl-tip">
                        <span className="tl-tip-card">
                          {entry.detail ? (
                            <span className="tl-tip-detail">{entry.detail}</span>
                          ) : null}
                          <span className="tl-tip-date">{entry.years.join(', ')}</span>
                        </span>
                      </span>
                    </span>
                  </li>
                )
              })}
          </ul>
        </li>
      ))}
    </ol>
  )
}
