import Linkable from './Linkable'
import { WORDMARK } from './SiteHeader'

/* --- Edit the footer here ------------------------------------------------ */

const NOTE = 'Vibed by Ramus Hu. © 2026. All rights reserved.'

const LINKS = [
  { label: 'Email', href: 'mailto:ramushu0410@gmail.com' },
  { label: 'GitHub', href: 'https://github.com/RamusHu0410' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ramushu/' },
  /* { label: 'Résumé', href: '' } */
]

/* ------------------------------------------------------------------------- */

export default function SiteFooter() {
  return (
    // A darker band closes every page: a change of background instead of a
    // rule (Refactoring UI §8.5.2), and some variation down a long page (§8.3.1).
    <footer className="relative z-10 mt-32 bg-sunk">
      <div className="ui-scroll-rise mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:grid-cols-[1fr_auto] sm:items-end sm:px-12 lg:px-16">
        <div>
          <p className="font-serif text-3xl tracking-tight">{WORDMARK}</p>
          <p className="meta mt-3">{NOTE}</p>
        </div>

        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {LINKS.map((link) => (
            <li key={link.label}>
              <Linkable
                href={link.href}
                className="font-sans text-sm font-medium text-ink-soft"
                linkedClassName="text-link"
              >
                {link.label}
              </Linkable>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
