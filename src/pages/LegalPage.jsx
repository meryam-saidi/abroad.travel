// The legal pages: /privacy, /terms, /anti-fraud. One template, the content is in data/legal.js.
// A simple dark band on top (same universe as the other pages, without the globe), then light text made for reading.
import { useEffect } from 'react'
import { LEGAL_PAGES } from '../data/legal'
import NotFound from './NotFound'

export default function LegalPage({ id }) {
  const page = LEGAL_PAGES[id]

  useEffect(() => {
    if (page) document.title = `${page.title} | Abroad Travel`
  }, [page])

  if (!page) return <NotFound />

  return (
    <>
      <section className="legal-hero">
        <h1>{page.title}</h1>
        <p>Last updated: {page.updated}</p>
      </section>

      <div className="page-light">
        <article className="legal band">
          <p className="legal-draft">Draft: this page will be reviewed before the site goes live.</p>
          <p className="legal-intro">{page.intro}</p>
          {page.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {/* A section can have a list, paragraphs, or both (data/legal.js) */}
              {s.list && <ul>{s.list.map((item) => <li key={item}>{item}</li>)}</ul>}
              {s.p?.map((text) => <p key={text}>{text}</p>)}
            </section>
          ))}
        </article>
      </div>
    </>
  )
}
