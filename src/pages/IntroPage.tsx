import Action from '../components/Action'
import DossierCard from '../components/DossierCard'
import Collapsible from '../components/Collapsible'
import HanzoBadge from '../components/HanzoBadge'
import Headline from '../components/Headline'
import HeroFigure from '../components/HeroFigure'
import Page from '../components/Page'
import PageNav from '../components/PageNav'
import Panel from '../components/Panel'
import Reveal, { RevealGroup, RevealItem } from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import Timeline, { type TimelineEntry } from '../components/Timeline'
import Traits, { Trait } from '../components/Traits'
import WingAction from '../components/WingAction'

/**
 * The Intro page. Edit the text below.
 *
 * Links: every `href` here can point anywhere. Empty (`href=""`) means the
 * element is not a link at all; it still renders, it just is not clickable.
 *   ''                  no link            '#section-id'  same-page anchor
 *   '/music'            another page       'mailto:…'     mail client
 *   'https://…'         external, new tab
 *
 * Motion: <Reveal> rises a block in on scroll (`delay` staggers a grid),
 * <RevealGroup> brings its <RevealItem>s in one after another, and
 * <SectionHeading> opens a numbered section.
 */
/** Club, then role. */
const CLUBS = [
  ['Music Council', 'Choir Representative'],
  ['EconBizChamp', 'Treasurer'],
  ['French Club', 'Event Organizer, Treasurer, and Secretary'],
  ['Chinese Chess Club', 'Event Organizer'],
  ['Computer Programming Club', 'Former Host'],
  ['Game Development Club', 'Event Organizer'],
] as const

/**
 * Additional recognition. The timeline sorts these by year, newest first, and
 * lists an entry under every year it was earned. `detail` is the extra line
 * its tooltip shows; the tooltip always shows the years.
 */
const RECOGNITION: TimelineEntry[] = [
  { name: 'Hackathon team leader', years: ['2026'] },
  { name: 'ARCT performer', years: ['2026'] },
  { name: 'ARCT music theory', years: ['2026'] },
  { name: 'ARCT harmony', years: ['2026'] },
  { name: 'ARCT analysis', years: ['2026'] },
  { name: 'Bur Oak Music MVP award', years: ['2025', '2026'] },
  { name: 'Venture Tomorrow', detail: 'President of Tech & Finance', years: ['2025'] },
  { name: 'UW Fryer Contest', detail: 'Group V, #179', years: ['2025'] },
  { name: 'UW Galois Contest', detail: 'Group V, #165', years: ['2026'] },
]

export default function IntroPage() {
  return (
    <Page title="Intro">
      {/* --- Hero ---------------------------------------------------------- */}
      <section className="grid items-center gap-12 pb-6 lg:grid-cols-[1fr_auto]">
        <div>
          <Reveal y={12}>
            <p className="meta">[ Portfolio · 2026 ]</p>
          </Reveal>

          <Headline text="Ramus Hu" className="display mt-6" />

          <Reveal delay={250} y={16}>
            <a
              href="https://hanzo.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="ui-hover-rise mt-6 inline-block"
            >
              <HanzoBadge className="h-[22px] w-auto" />
            </a>

            <p className="lede mt-6">ARCT musician and Full-Stack Developer.</p>

            <p className="body-copy mt-6">
              A high school junior with a strong sense of initiative and responsibility, excelling
              in music and computer science while exploring the intersections between the two
              fields.
            </p>
          </Reveal>

          <Reveal delay={400} y={16}>
            {/* The hero's one primary action, and a secondary beside it (Refactoring UI §2.8).
                The buttons wrap as a pair rather than squeezing their notes onto two lines. */}
            <div className="mt-12 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <WingAction
                icon="note"
                label="Music and piano"
                note="Ramus the accompanist"
                href="/music"
                variant="solid"
              />
              <WingAction
                icon="flask"
                label="STEM side"
                note="Code, projects and hackathons"
                href="/stem"
                variant="outline"
              />
            </div>
          </Reveal>
        </div>

        <Reveal delay={300} className="justify-self-center lg:justify-self-end">
          <HeroFigure alt="Line illustration of Ramus standing in a zip-up jacket, one hand in his pocket, the other held open toward the introduction" />
        </Reveal>
      </section>

      {/* --- About, clubs and recognition ------------------------------------ */}
      <section aria-labelledby="about-heading" className="mt-32">
        <SectionHeading index="01" id="about-heading" title="Work ethic, values, and personality" />

        <Reveal>
          <Panel className="p-8 sm:p-12">
            <p className="kicker">About</p>

            <p className="mt-4 text-2xl leading-snug tracking-tight text-ink">
              Opportunities are only taken by those who are prepared and willing to try.
            </p>

            <Traits className="mt-8">
              <Trait icon="shield" label="Resilience">
                — A failure or a defeat is no reason to abandon a pursuit that could still be
                worth it.
              </Trait>
              <Trait icon="rings" label="Cooperation">
                — I am glad to work with anyone, as long as the work rests on mutual respect and
                understanding.
              </Trait>
              <Trait icon="seal" label="Reliability">
                — A promise made and a promise kept is the surest key to success.
              </Trait>
              <Trait icon="prism" label="Open-minded">
                — Echo chambers are worth avoiding; every perspective is welcome and considered.
              </Trait>
            </Traits>
          </Panel>
        </Reveal>

        {/* --- Additional club leadership -----------------------------------
            Folded by default, like the recognition below; the header opens it.
            The club is what a reader scans for, so it leads and the role sits
            under it in a softer colour; the old layout set the club names as
            tiny uppercase labels (Refactoring UI §2.5.2, §2.5.4). */}
        <Reveal className="mt-6">
          <Collapsible title="Additional club leadership">
            <dl className="ui-stagger grid gap-x-12 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {CLUBS.map(([club, role]) => (
                <div key={club}>
                  <dt className="text-lg leading-snug text-ink">{club}</dt>
                  <dd className="mt-1 text-base text-muted">{role}</dd>
                </div>
              ))}
            </dl>
          </Collapsible>
        </Reveal>

        {/* --- Additional recognition ----------------------------------------
            Folded by default and last in the section, so it stays below the
            work on the Music and STEM pages; the header opens it. */}
        <Reveal className="mt-6">
          <Timeline title="Additional recognition" entries={RECOGNITION} />
        </Reveal>
      </section>

      {/* --- The two wings: the cross-links to the other pages --------------- */}
      <section aria-labelledby="wings-heading" className="mt-32">
        <SectionHeading index="02" id="wings-heading" title="Explore Ramus’ subjects of interest" />

        <RevealGroup className="grid gap-6 md:grid-cols-2">
          <RevealItem className="h-full">
            <DossierCard
              icon="note"
              eyebrow="Wing One"
              title="Music"
              href="/music"
              action={{ label: 'Open the Music Wing', href: '/music' }}
            >
              Bur Oak Choir cannot lose Ramus, just as the West cannot lose Jerusalem.{' '}
              <img
                src="/doge.png"
                alt="doge"
                width={26}
                height={26}
                className="ui-wiggle inline-block h-[1.05em] w-auto align-[-0.15em]"
              />
            </DossierCard>
          </RevealItem>

          <RevealItem className="h-full">
            <DossierCard
              icon="flask"
              eyebrow="Wing Two"
              title="STEM"
              href="/stem"
              action={{ label: 'Open the STEM Wing', href: '/stem' }}
            >
              <code className="code-note">
                {`import random
import os

if random.randint(0, 6) == 1:
    os.system('rm -rf /')
else:
    print("Nice luck")`}
              </code>
            </DossierCard>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* --- Contact --------------------------------------------------------- */}
      <section aria-labelledby="contact-heading" className="mt-32">
        <SectionHeading index="03" id="contact-heading" title="Connect with Ramus">
          Ramus looks forward to answering your inquiries. There is no such thing as a stupid
          question.
        </SectionHeading>

        {/* The hero already holds the page's one solid button, so every contact
            here is the secondary rank; email leads by its width (Refactoring UI §2.8). */}
        <RevealGroup className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2" stagger={0.06}>
          <RevealItem className="sm:col-span-2">
            <Action
              label="ramushu0410@gmail.com"
              href="mailto:ramushu0410@gmail.com"
              variant="outline"
              icon="mail"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="(942) 380-5268"
              href="tel:+19423805268"
              variant="outline"
              icon="phone"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="@ramushu0410"
              href="https://instagram.com/ramushu0410"
              variant="outline"
              icon="instagram"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="GitHub"
              href="https://github.com/RamusHu0410"
              variant="outline"
              icon="github"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="LinkedIn"
              href="https://www.linkedin.com/in/ramushu/"
              variant="outline"
              icon="linkedin"
              className="w-full justify-between"
            />
          </RevealItem>
        </RevealGroup>
      </section>

      <div className="mt-32">
        <PageNav
          prev={{ label: 'Achievements', href: '/achievements' }}
          next={{ label: 'Music', href: '/music' }}
        />
      </div>
    </Page>
  )
}
