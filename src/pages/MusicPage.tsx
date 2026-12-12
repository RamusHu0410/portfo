import { useState } from 'react'
import Action from '../components/Action'
import EntryCard from '../components/EntryCard'
import FeatureCard from '../components/FeatureCard'
import Headline from '../components/Headline'
import Page from '../components/Page'
import PageNav from '../components/PageNav'
import Reveal, { RevealGroup, RevealItem } from '../components/Reveal'
import SketchPortrait from '../components/SketchPortrait'
import SectionHeading from '../components/SectionHeading'

/**
 * The Music page. Edit the text below.
 *
 * Links: every `href` here can point anywhere. Empty (`href=""`) means the
 * element is not a link at all; it still renders, it just is not clickable.
 */
export default function MusicPage() {
  const [ramusodyClicks, setRamusodyClicks] = useState(0)

  return (
    <Page title="Music">
      {/* --- Hero ---------------------------------------------------------- */}
      <header className="grid items-center gap-12 lg:grid-cols-[1fr_auto]">
        <div>
          <Reveal y={12}>
            <p className="meta">[ Wing One ]</p>
          </Reveal>

          <Headline text="Music" className="display mt-6" />

          <Reveal delay={250} y={16}>
            <p className="lede mt-6">
              An experienced collaborative pianist for exams, auditions and performances.
            </p>

            <ul className="hero-points mt-6">
              <li>First accompanist, Bur Oak Choir</li>
              <li>Alternate pianist, Toronto Youth Symphony Orchestra</li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={300} className="order-first lg:order-none">
          <SketchPortrait alt="Line drawing of Ramus playing the piano" className="w-32 sm:w-48 lg:w-64" />
        </Reveal>
      </header>

      {/* --- Statement ------------------------------------------------------- */}
      <Reveal className="mt-24">
        <FeatureCard
          cite="Ms. Lee, choir director — Music Award Ceremony, 2026"
          action={{
            label: 'Spring Ramusody!!!',
            href: '',
            onClick: () => setRamusodyClicks((clicks) => clicks + 1),
          }}
          actionAside={
            <span aria-live="polite" className="meta rounded-full bg-sunk px-3 py-1">
              {/* Keyed on the count, so the number springs in on each click. */}
              <span key={ramusodyClicks} className={`inline-block ${ramusodyClicks ? 'ui-pop' : ''}`}>
                × {ramusodyClicks}
              </span>
            </span>
          }
        >
          Ramus performed in 10 of the 16 front-of-curtain auditions, so we, the teachers, decided
          to name our concert Spring Ramusody instead of Spring Rhapsody.
        </FeatureCard>
      </Reveal>

      {/* --- Entries ---------------------------------------------------------- */}
      <section aria-labelledby="entries-heading" className="mt-32">
        <SectionHeading index="01" id="entries-heading" title="Selected work" />

        {/* Featured: the one recording with a still, image beside text. */}
        <Reveal className="mb-6">
          <EntryCard
            wide
            title="Chopin — Polonaise in A-flat major, Op. 53"
            meta="Dec 2025"
            href="https://youtu.be/3vIi7mJCrao"
            action={{ label: 'Listen', href: 'https://youtu.be/3vIi7mJCrao' }}
            image={{
              src: '/recordings/polonaise-op53.jpg',
              play: true,
              alt: 'Ramus playing a Steinway grand on a dark stage at the 2025 Winter Concert',
            }}
          >
            Maestro!! The “Heroic” Polonaise at the 2025 Winter Concert.
          </EntryCard>
        </Reveal>

        <RevealGroup className="grid gap-6 lg:grid-cols-3">
          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Chopin — Piano Concerto No. 1 in E minor, Op. 11 (selection)"
              meta="Mar 2026"
              href="https://www.instagram.com/p/DVXSPL2iE-6/"
              action={{ label: 'Listen', href: 'https://www.instagram.com/p/DVXSPL2iE-6/' }}
            >
              Chopin’s most beautiful melody, recorded on his 216th birthday.
            </EntryCard>
          </RevealItem>

          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Chopin — Ballade No. 3 in A-flat major, Op. 47"
              meta="Jun – Dec 2025"
              href="https://youtu.be/Gtq1ZB71_vI"
              action={{ label: 'Listen', href: 'https://youtu.be/Gtq1ZB71_vI' }}
            >
              Found inspiration after an exhausting concert.
            </EntryCard>
          </RevealItem>

          <RevealItem className="h-full">
            <EntryCard
              tilt
              title="Chopin — Étude Op. 10 No. 12, “Revolutionary”"
              meta="Sep 2025"
              href="https://youtu.be/OgJFlb6_IMY"
              action={{ label: 'Listen', href: 'https://youtu.be/OgJFlb6_IMY' }}
            >
              Inspired by the 2025 V-Day military parade.
            </EntryCard>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* --- Accompanist / contact --------------------------------------------- */}
      <section aria-labelledby="hire-heading" className="mt-32">
        <SectionHeading index="02" id="hire-heading" title="Accompanist available" />

        {/* An address, a number and a handle say what they are, so they need
            no "Email / Phone" labels (Refactoring UI §2.5.1). Booking is this
            page's one primary action (§2.8). */}
        <RevealGroup className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2" stagger={0.06}>
          <RevealItem className="sm:col-span-2">
            <Action
              label="ramushu0410@gmail.com"
              href="mailto:ramushu0410@gmail.com"
              variant="solid"
              icon="mail"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="+1 (942) 380-5268"
              href="tel:+19423805268"
              variant="outline"
              icon="phone"
              className="w-full justify-between"
            />
          </RevealItem>
          <RevealItem>
            <Action
              label="@ramushu0410"
              href="https://www.instagram.com/ramushu0410"
              variant="outline"
              icon="instagram"
              className="w-full justify-between"
            />
          </RevealItem>
        </RevealGroup>
      </section>

      <div className="mt-32">
        <PageNav prev={{ label: 'Intro', href: '/' }} next={{ label: 'STEM', href: '/stem' }} />
      </div>
    </Page>
  )
}
