import { useUnlockOnMount } from '../achievements'
import Action from '../components/Action'
import Headline from '../components/Headline'
import Page from '../components/Page'
import Reveal from '../components/Reveal'

/** Shown when a URL does not match any page. */
export default function NotFoundPage() {
  useUnlockOnMount('notFound')

  return (
    <Page title="Not found">
      <section className="py-16 sm:py-24">
        <Reveal y={12}>
          <p className="meta">[ 404 · Off the map ]</p>
        </Reveal>

        <Headline text="No permission granted" className="display mt-6 max-w-4xl" />

        <Reveal delay={300} y={16}>
          <p className="lede mt-6">Hey, what are you doing here? Super bad...</p>

          <div className="mt-12">
            <Action label="Back to the Intro" href="/" variant="solid" icon="arrowRight" />
          </div>
        </Reveal>
      </section>
    </Page>
  )
}
