// Template 1: one page per category (/visas, /immigration, /travel, /money-exchange, /passport).
// Calm style: dark hero with the mini globe, then light content (validated mockup "Calm · Category page").
//
// The route tells us which category to show with the `id` prop (see routes.jsx).
// The texts come from data/services.js (the services list) and data/pages.js (everything else).
import { useEffect, useRef } from 'react'
import Link from '../components/TransitionLink' // our Link: same as React Router's, with the board transition
import { CATEGORIES } from '../data/services'
import { CATEGORY_PAGES } from '../data/pages'
import PageHero from '../components/PageHero'
import WhyUs from '../components/WhyUs'
import Process from '../components/Process'
import Faq from '../components/Faq'
import Contact from '../components/Contact'
import { useReveal } from '../components/useReveal'
import NotFound from './NotFound'

export default function CategoryPage({ id }) {
  const root = useRef(null)
  const category = CATEGORIES.find((c) => c.id === id)
  const page = CATEGORY_PAGES[id]
  useReveal(root, [id])

  // The browser tab title (Google's title comes later, with the pre-rendering step).
  useEffect(() => {
    if (page) document.title = `${page.heroTitle} | Abroad Travel`
  }, [page])

  if (!category || !page) return <NotFound />

  return (
    <div ref={root}>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: category.title }]}
        title={page.heroTitle}
        lead={page.lead}
        whatsappText={`Hello Abroad Travel, I have a question about ${category.title.toLowerCase()}.`}
        globe={{ fan: category.fan, dest: category.dest?.coords, home: category.home }}
      />

      {/* Everything below the hero is light: the .page-light class switches the colors (see styles.css). */}
      <div className="page-light">
        <section className="band">
          <div className="section-head reveal">
            <p className="kicker">{category.title}</p>
            <h2>{page.listTitle}</h2>
          </div>
          <ul className="item-rows">
            {category.items.map((item) => (
              <li className="reveal" key={item.title}>
                {/* Visa types have their own page (they have a slug): the whole row is a link.
                    The other services are plain rows for now. */}
                {item.slug ? (
                  <Link className="item-row" to={`${category.path}/${item.slug}`}>
                    <span className="item-title">{item.title}</span>
                    <span className="item-text">{item.text}</span>
                    <span className="item-arrow" aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <div className="item-row">
                    <span className="item-title">{item.title}</span>
                    <span className="item-text">{item.text}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <WhyUs />
        <Process steps={page.steps} title={`${category.title}: how it works`} />
        <Faq items={page.faq} title={`${category.title} questions`} />
        <Contact title="Tell us about your plans" />
      </div>
    </div>
  )
}
