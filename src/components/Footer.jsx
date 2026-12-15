// The footer: links, contact, legal notice, and the agency's name revealed in big letters.
//
// The reveal: we split the name into one <span> per letter, each inside a box with
// overflow: hidden (the same "slot" trick as the menu links), then let them rise one by one.

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Link from './TransitionLink' // our Link: same as React Router's, with the board transition
import { CONTACT, whatsappLink } from '../data/contact'
import OfficeLinks from './OfficeLinks'

const NAME = 'ABROAD TRAVEL'

const LINKS = [
  { label: 'Services', href: '/#services' },
  { label: 'Destinations', href: '/#destinations' },
  { label: 'How it works', href: '/#process' },
  { label: 'About us', href: '/#about' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Contact', href: '/#contact' },
]

export default function Footer() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(root.current.querySelectorAll('.big-name i'), {
          yPercent: 110,
          duration: 0.9,
          ease: 'power4.out',
          // stagger as an object: `each` = delay between letters, `from: 'center'` = start
          // from the middle letters and spread to both ends. Feels more "opening" than left to right.
          stagger: { each: 0.04, from: 'center' },
          scrollTrigger: { trigger: root.current.querySelector('.big-name'), start: 'top 95%', once: true },
        })
      })
    },
    { scope: root }
  )

  return (
    <footer className="footer" ref={root}>
      <div className="footer-cols band-x">
        <div>
          <p className="footer-title">Explore</p>
          {/* Link (from React Router) instead of <a>: it changes page without reloading the whole site.
              '/#services' = the home page, at the Services section (App.jsx does the scroll). */}
          <ul>{LINKS.map((l) => <li key={l.href}><Link to={l.href}>{l.label}</Link></li>)}</ul>
        </div>
        <div>
          <p className="footer-title">Contact</p>
          <ul>
            <li><a href={'tel:+' + CONTACT.whatsappNumber}>{CONTACT.phone}</a></li>
            <li><a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp</a></li>
            <li><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a></li>
            <li><a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram ↗</a></li>
            <li><a href={CONTACT.youtube} target="_blank" rel="noreferrer">YouTube ↗</a></li>
            <li><OfficeLinks className="footer-offices" /></li>
            <li>{CONTACT.hours}</li>
          </ul>
        </div>
        <div className="footer-legal">
          <p className="footer-title">Good to know</p>
          {/* An important line for a visa agency: it protects the client and sets honest expectations. */}
          <p>Abroad Travel is a private travel and visa assistance agency. We are not affiliated with any embassy or government. Visa decisions are made solely by the authorities of each country.</p>
          <p className="footer-small">
            <Link to="/privacy">Privacy policy</Link> · <Link to="/terms">Terms</Link> · <Link to="/anti-fraud">Stay safe from fraud</Link>
          </p>
        </div>
      </div>

      {/* aria-label gives screen readers the name in one piece, instead of letter by letter. */}
      <p className="big-name" aria-label="Abroad Travel">
        {NAME.split('').map((ch, i) => (
          // A space would collapse inside an inline-block, so we use a non-breaking space for it.
          <span key={i} aria-hidden="true"><i>{ch === ' ' ? ' ' : ch}</i></span>
        ))}
      </p>

      <p className="footer-copy band-x">© {new Date().getFullYear()} Abroad Travel. All rights reserved.</p>
    </footer>
  )
}
