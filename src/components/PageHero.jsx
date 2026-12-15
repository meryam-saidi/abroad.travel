// The dark top of every inner page: breadcrumb, title, sentence, buttons and the mini globe.
// It keeps the night universe of the home page, then the page switches to light below it.
import Link from './TransitionLink' // our Link: same as React Router's, with the board transition
import MiniGlobe from './MiniGlobe'
import { whatsappLink } from '../data/contact'

export default function PageHero({ crumbs, title, lead, whatsappText, globe }) {
  // "Free consultation" scrolls to the form at the bottom of this same page.
  const toForm = (e) => {
    e.preventDefault()
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="page-hero">
      <div className="page-hero-inner">
        <div className="page-hero-text">
          {/* The breadcrumb: where we are in the site. <nav aria-label> tells screen readers what this list is. */}
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) =>
              c.to ? (
                <span key={c.label}><Link to={c.to}>{c.label}</Link> / </span>
              ) : (
                <span key={c.label} aria-current="page">{c.label}</span>
              )
            )}
          </nav>
          <h1>{title}</h1>
          <p>{lead}</p>
          <div className="page-hero-actions">
            <a className="btn" href="#contact" onClick={toForm}>Free consultation</a>
            <a className="btn-ghost" href={whatsappLink(whatsappText)} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
        <div className="page-hero-globe">
          <MiniGlobe {...globe} />
        </div>
      </div>
    </section>
  )
}
