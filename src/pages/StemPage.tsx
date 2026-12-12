import Action from '../components/Action'
import EntryCard from '../components/EntryCard'
import HackathonMap from '../components/HackathonMap'
import Headline from '../components/Headline'
import Ledger, { LedgerRow } from '../components/Ledger'
import Linkable from '../components/Linkable'
import NoteList, { Note } from '../components/NoteList'
import Page from '../components/Page'
import PageNav from '../components/PageNav'
import Panel from '../components/Panel'
import Reveal, { RevealGroup, RevealItem } from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'

/**
 * Hanzo AI's mark, from the official press kit (hanzo.ai/press). The solid
 * shards take the text colour; the two light shards stay as Hanzo draws them.
 * Per the kit: monochrome only, never stretched, skewed or tilted.
 */
function HanzoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 67 67" className={className} aria-hidden="true" focusable="false">
      <path d="M22.21 67V44.6369H0V67H22.21Z" fill="currentColor" />
      <path d="M0 44.6369L22.21 46.8285V44.6369H0Z" fill="#DDDDDD" />
      <path d="M66.7038 22.3184H22.2534L0.0878906 44.6367H44.4634L66.7038 22.3184Z" fill="currentColor" />
      <path d="M22.21 0H0V22.3184H22.21V0Z" fill="currentColor" />
      <path d="M66.7198 0H44.5098V22.3184H66.7198V0Z" fill="currentColor" />
      <path d="M66.6753 22.3185L44.5098 20.0822V22.3185H66.6753Z" fill="#DDDDDD" />
      <path d="M66.7198 67V44.6369H44.5098V67H66.7198Z" fill="currentColor" />
    </svg>
  )
}

/** Hanzo internship highlights: `title` and `keywords` show at rest, `detail` on hover/focus. */
const HANZO_WORK = [
  {
    title: 'MCP Integration & Testing',
    keywords: ['JSON-RPC', '13 MCP tools', '6 clients'],
    detail:
      'Developed automated JSON-RPC end-to-end tests for 13 unified MCP tools and validated interoperability across six AI coding clients.',
  },
  {
    title: 'Cross-Platform QA',
    keywords: ['Inference', 'APIs', 'Embeddings', 'UI'],
    detail:
      'Tested local LLM inference, API compatibility, embeddings, and UI functionality across platforms.',
  },
  {
    title: 'Security & Reliability',
    keywords: ['Sandboxing', 'Guardrails', 'API health'],
    detail:
      'Tested sandboxed MCP tool discovery, target-scope guardrails, node-graph pipelines, and API health.',
  },
]

/**
 * The STEM page. Entries mirror the public repositories on
 * github.com/RamusHu0410; keep them in step when a project ships.
 *
 * Links: every `href` here can point anywhere. Empty (`href=""`) means the
 * element is not a link at all; it still renders, it just is not clickable.
 */
export default function StemPage() {
  return (
    <Page title="STEM">
      {/* --- Hero ---------------------------------------------------------- */}
      <header>
        <Reveal y={12}>
          <p className="meta">[ Wing Two ]</p>
        </Reveal>

        <Headline text="STEM" className="display mt-6" />

        <Reveal delay={250} y={16}>
          <p className="lede mt-6">
            Full-stack developer experienced in <span className="lang-mark">Python</span> and{' '}
            <span className="lang-mark">TypeScript</span>.
          </p>

          <ul className="hero-points mt-6">
            <li>Leads a prize-winning hackathon team</li>
            <li>Has shipped multiple products to the web and the App Store</li>
          </ul>
        </Reveal>
      </header>

      {/* --- Hackathon map ---------------------------------------------------
          Campuses and events live in src/hackathons.ts (SITES). */}
      <section aria-labelledby="map-heading" className="mt-32">
        <SectionHeading index="01" id="map-heading" title="Hackathon trail" />

        <Reveal>
          <Panel className="p-3 sm:p-6">
            <HackathonMap />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-1 pt-4">
              <span className="meta">[ Lake Huron to Montréal ]</span>
              {/* On a phone the chart pans sideways; say so. */}
              <span className="kicker sm:hidden">Swipe to pan · tap a crest</span>
              <span className="kicker hidden sm:ml-auto sm:inline">Hover or tap a crest</span>
            </div>

            <p className="credit mt-2 px-1">
              Emblems belong to their universities. Map data from{' '}
              <a href="https://www.naturalearthdata.com/">Natural Earth</a>.
            </p>
          </Panel>
        </Reveal>
      </section>

      {/* --- Internship --------------------------------------------------------
          Photos and mark live in public/experience/hanzo/. They belong to
          Hanzo AI (hanzo.ai and its press kit) and are credited in the panel.
          TODO: replace every [bracketed] line with the real details. */}
      <section aria-labelledby="work-heading" className="mt-32">
        <SectionHeading index="02" id="work-heading" title="Internship" />

        <Reveal>
          <Panel variant="dark" as="article" className="overflow-hidden px-6 py-8 sm:p-12">
            <div className="flex items-center gap-4">
              {/* The mark is set in a lighter circle; colour carries the depth on
                  the dark band, no border needed (Refactoring UI §6.4.1, §8.5.2). */}
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-night-raised text-night-ink">
                <HanzoMark className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="kicker">Software Engineering Intern at</p>
                {/* The small date sits on the title's baseline, not its centre (§4.4). */}
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-3xl tracking-tight sm:text-4xl">
                    <Linkable href="https://hanzo.ai" linkedClassName="transition-colors hover:text-accent-soft">
                      Hanzo AI
                    </Linkable>
                  </h3>
                  <span className="meta">[ Nov 2026 — Current  ]</span>
                </div>
              </div>
            </div>

            <div className="mt-12 grid items-center gap-12 md:grid-cols-[1.15fr_1fr]">
              {/* Hanzo's press banner. Not tilted: it carries their mark. */}
              <figure className="print">
                <div className="ui-zoom rounded-xs">
                <img
                  src="/experience/hanzo/hanzo-workspace.jpg"
                  alt="Hanzo AI’s Open Intelligence banner: the Hanzo chat workspace with its model picker open on the Zen models"
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={630}
                  className="aspect-[40/21] w-full rounded-xs object-cover"
                />
                </div>
              </figure>

              <div>
                <p className="body-copy">
                  An integrated AI platform delivering layers of MCPs, specialized intelligent agents, intelligent automation, and scalable cloud infrastructure.
                  Worked on Section C - AI Engine, ML, Agents & MCP (Rust / Python / TS)
                </p>
                <p className="body-copy mt-4">
                  Contributed to AI infrastructure and agentic development across multiple
                  open-source projects, focusing on local LLM inference, MCP integrations,
                  multi-agent workflows, and automated testing.
                </p>
              </div>
            </div>

            {/* Highlights: the headline words show at rest; hovering (or focusing,
                for keyboard and touch) opens the detail beneath each one. */}
            <div className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <p className="kicker">What I worked on</p>
                <span className="kicker hidden sm:inline">Hover for details</span>
                <span className="kicker sm:hidden">Tap for details</span>
              </div>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {HANZO_WORK.map((item) => (
                  <li
                    key={item.title}
                    tabIndex={0}
                    className="group cursor-default rounded-xs bg-night-raised px-5 py-4 outline-none transition-colors hover:bg-night-raised/70 focus-visible:ring-2 focus-visible:ring-accent-soft"
                  >
                    <p className="text-lg tracking-tight text-night-ink transition-colors group-hover:text-accent-soft group-focus:text-accent-soft">
                      {item.title}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {item.keywords.map((k) => (
                        <li key={k} className="meta rounded-full border border-current/25 px-2 py-0.5 transition-colors duration-300 group-hover:text-night-ink group-focus:text-night-ink">
                          {k}
                        </li>
                      ))}
                    </ul>
                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-hover:grid-rows-[1fr] group-focus:grid-rows-[1fr] motion-reduce:transition-none">
                      <p className="body-copy overflow-hidden text-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100">
                        <span className="block pt-3">{item.detail}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Set off by space, not a rule (Refactoring UI §8.5.3). */}
            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
              <p className="credit">
                Photos and mark © Hanzo AI, Inc., from <a href="https://hanzo.ai">hanzo.ai</a> and
                its <a href="https://hanzo.ai/press">press kit</a>.
              </p>
              <Action
                label="Visit Hanzo"
                href="https://hanzo.ai"
                variant="outline"
                icon="arrowRight"
                className="sm:ml-auto"
              />
            </div>
          </Panel>
        </Reveal>
      </section>

      {/* --- Entries ---------------------------------------------------------- */}
      <section aria-labelledby="entries-heading" className="mt-32">
        <SectionHeading index="03" id="entries-heading" title="Selected projects" />

        {/* Featured: the flagship project, full width above the grid. No image on purpose. */}
        <Reveal className="mb-6">
          <EntryCard
            wide
            title="Hu-Accompany"
            meta="Featured · Jun 2026 — ongoing"
            href="https://github.com/RamusHu0410/hu-accompany"
            tags={[
              { label: 'Python', href: '' },
              { label: 'Flutter', href: '' },
              { label: 'Rust FFI', href: '' },
              { label: 'App Store', href: '' },
            ]}
            action={{ label: 'Source', href: 'https://github.com/RamusHu0410/hu-accompany' }}
          >
            A practice grader for pianists, open source and free on the App Store. It averages
            several good recordings into a reference, then scores your own on pitch, duration and
            dynamics, with a rubato check so expressive playing is not punished. Python backend,
            Flutter client, Rust for the native audio path.
          </EntryCard>
        </Reveal>

        <RevealGroup className="grid gap-6 md:grid-cols-2">
          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Musicology Guesser"
              meta="Aug 2026"
              href="https://musicology-guesser.vercel.app/"
              tags={[
                { label: 'React 19', href: '' },
                { label: 'TypeScript', href: '' },
                { label: 'Spring Boot', href: '' },
              ]}
              action={{ label: 'Source', href: 'https://github.com/RamusHu0410/Musicology-Guesser' }}
              image={{
                src: '/projects/musicology-guesser.jpg',
                alt: 'Musicology Guesser game screen: a handwritten score beside a map of Europe for guessing the region',
              }}
            >
              Guess the composer from an excerpt of the manuscript. Four axes — composer, era,
              region, instrumentation — 500 points each, plus a Field Guide for beginners and a
              collection you unlock as your ear improves. React and Zustand front end, Java 21 and
              Spring Boot behind it, no database.
            </EntryCard>
          </RevealItem>

          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="CircuitForge"
              meta="2026"
              href="https://github.com/RamusHu0410/CircuitForge"
              tags={[
                { label: 'Python', href: '' },
                { label: 'TypeScript', href: '' },
                { label: 'KiCad', href: '' },
              ]}
              action={{ label: 'Source', href: 'https://github.com/RamusHu0410/CircuitForge' }}
              image={{
                // Cropped to the schematic: the full 1280 px screen shrank its
                // text to about 5 px at card size (Refactoring UI §7.3.2).
                src: '/projects/circuitforge-schematic.jpg',
                alt: 'CircuitForge’s push-button LED schematic: an Arduino Uno with a switch, a resistor, an LED and a capacitor, with live voltages on two wires',
              }}
            >
              A beginner-friendly companion for KiCad. Describe a circuit in plain English and a
              rule-based engine builds the schematic, checks it with KiCad’s own ERC, and explains
              every value. A built-in lab simulates the circuit in 2D and 3D, with lessons and
              quizzes.
            </EntryCard>
          </RevealItem>

          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Venture Tomorrow"
              meta="Jun 2026"
              href="https://venture-tomorrow.vercel.app"
              tags={[
                { label: 'Next.js', href: '' },
                { label: 'Prisma', href: '' },
                { label: 'Postgres', href: '' },
              ]}
              action={{ label: 'Live site', href: 'https://venture-tomorrow.vercel.app' }}
              image={{
                src: '/projects/venture-tomorrow.jpg',
                alt: 'Venture Tomorrow home page with the headline Building Tomorrow’s Tech Founders',
              }}
            >
              A site for a student venture programme: events, members, and two application forms
              that write straight to Postgres through Prisma. Next.js app router with API routes,
              Framer Motion for the glass-and-grid look.
            </EntryCard>
          </RevealItem>

          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Room Portfolio"
              meta="Jul 2026"
              href="https://ramus-room.vercel.app"
              tags={[
                { label: 'Three.js', href: '' },
                { label: 'React Three Fiber', href: '' },
              ]}
              action={{ label: 'Live demo', href: 'https://ramus-room.vercel.app' }}
              image={{
                src: '/projects/room-portfolio.jpg',
                alt: 'A moonlit 3D bedroom with a desk, glowing laptop and piano, labels floating over each clickable object',
              }}
            >
              An earlier portfolio you explore instead of scrolling through: a 3D room built with Three.js and
              React Three Fiber, where each object opens a part of the story. The reason this
              version exists.
            </EntryCard>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* --- Stack + notes ---------------------------------------------------- */}
      <section aria-labelledby="stack-heading" className="mt-32">
        <SectionHeading index="04" id="stack-heading" title="Tech stack" />

        <div className="grid gap-6 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <Panel className="h-full px-8 py-4 sm:px-12">
              <Ledger>
                <LedgerRow
                  label="Frontend"
                  value="React 19, TypeScript, Next.js, Vite, Tailwind, Zustand"
                  href=""
                />
                <LedgerRow
                  label="Backend"
                  value="Java 21 with Spring Boot, Python, Next.js API routes"
                  href=""
                />
                <LedgerRow label="Also" value="Rust FFI, Flutter and Dart, Three.js" href="" />
                <LedgerRow
                  label="Data"
                  value="Postgres with Prisma, JSON content, no ORM heroics"
                  href=""
                />
              </Ledger>
            </Panel>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-2">
            <Panel variant="inset" className="h-full p-8 sm:p-12">
              <h3 className="kicker">Notes</h3>
              <div className="mt-6">
                <NoteList>
                  <Note label="GitHub" href="https://github.com/RamusHu0410">
                    All five repositories are public — read the source, open an issue.
                  </Note>
                  <Note label="Open to" href="mailto:ramushu0410@gmail.com">
                    Hackathons, internships, and anyone building at the seam of music and code.
                  </Note>
                </NoteList>
              </div>
            </Panel>
          </Reveal>
        </div>
      </section>

      <div className="mt-32">
        <PageNav prev={{ label: 'Music', href: '/music' }} next={{ label: 'Achievements', href: '/achievements' }} />
      </div>
    </Page>
  )
}
