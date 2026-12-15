// Template 2: one page per visa type (/visas/study-visa, /visas/work-visa...).
// Calm style without cards (validated mockup "Calm · Visa type page"): lines and lists instead of boxes.
import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import Link from '../components/TransitionLink' // our Link: same as React Router's, with the board transition
import { VISA_TYPES } from '../data/services'
import { VISA_PAGES } from '../data/pages'
import PageHero from '../components/PageHero'
import Process from '../components/Process'
import Faq from '../components/Faq'
import Contact from '../components/Contact'
import { useReveal } from '../components/useReveal'
import NotFound from './NotFound'

export default function VisaTypePage() {
  // useParams gives us the variable part of the address: for /visas/study-visa, slug = "study-visa".
  const { slug } = useParams()
  const root = useRef(null)
  const visa = VISA_TYPES.find((v) => v.slug === slug)
  const page = VISA_PAGES[slug]
  useReveal(root, [slug]) // [slug]: going from one visa page to another replays the reveals

  useEffect(() => {
    if (page) document.title = `${page.heroTitle} | Abroad Travel`
  }, [page])

  if (!visa || !page) return <NotFound /> // /visas/anything-else → 404

  const others = VISA_TYPES.filter((v) => v.slug !== slug)

  return (
    <div ref={root}>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Visas', to: '/visas' }, { label: visa.title }]}
        title={page.heroTitle}
        lead={page.lead}
        whatsappText={`Hello Abroad Travel, I have a question about a ${visa.title.toLowerCase()}.`}
        globe={{ fan: page.countries.map((c) => c.coords) }}
      />

      <div className="page-light">
        {/* Who it's for: 3 columns separated by fine lines */}
        <section className="band">
          <div className="section-head reveal">
            <p className="kicker">Who it&apos;s for</p>
            <h2>Is this for you?</h2>
          </div>
          <ul className="profiles">
            {page.profiles.map((p) => (
              <li className="reveal" key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Popular countries: rows with the country code */}
        <section className="band">
          <div className="section-head reveal">
            <p className="kicker">Popular countries</p>
            <h2>{page.countriesTitle}</h2>
          </div>
          <ul className="country-rows">
            {page.countries.map((c) => (
              <li className="reveal" key={c.code}>
                <span className="country-code">{c.code}</span>
                <span>
                  <strong>{c.name}</strong>
                  <span>{c.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* What we do + documents, side by side */}
        <section className="band">
          <div className="two-lists">
            <div className="reveal">
              <p className="kicker">What we do</p>
              <h2>For your {visa.title.toLowerCase()}</h2>
              <ul className="check-list">
                {page.does.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div className="reveal docs">
              <p className="kicker">Documents usually needed</p>
              <h2>Your checklist</h2>
              <ul className="box-list">
                {page.docs.map((d) => <li key={d}>{d}</li>)}
              </ul>
              <p className="note">The final list depends on the country and the embassy. You get your own checklist after the first meeting.</p>
            </div>
          </div>
        </section>

        <Process steps={page.steps} title={`Your ${visa.title.toLowerCase()}, step by step`} />

        {/* Timelines and fees: no invented numbers */}
        <section className="band">
          <div className="fees reveal">
            <h2>Timelines and fees</h2>
            <p>Processing times and embassy fees depend on the country and the season. We tell you everything upfront, and the first consultation is free.</p>
          </div>
        </section>

        <Faq items={page.faq} title={`${visa.title} questions`} />
        <Contact defaultPurpose={visa.title} title={`Start your ${visa.title.toLowerCase()}`} />

        <section className="band others">
          <p className="kicker">Other visa types</p>
          <p className="other-links">
            {others.map((o) => <Link key={o.slug} to={`/visas/${o.slug}`}>{o.title} →</Link>)}
          </p>
        </section>
      </div>
    </div>
  )
}
