// The services section, right after the globe story: a "split" layout driven by HOVER (no scroll animation).
// It shows the 5 categories (Visas, Immigration, Travel, Money exchange, Passport services) from data/services.js.
//
// - Desktop: the 7 services are a list on the right. Hovering (or focusing with the keyboard) a row
//   makes it the active service. The panel on the left then shows that service: its icon inside the
//   planet, its description, what's included, and the link to its page. A gold bar slides to the active row.
//   Clicking a row opens the service page.
// - Mobile (no hover): no left panel. Each row is an accordion: tap it to open its details and link.
//
// Why the details are in the panel and not inside the row: if the row grew on hover, the rows below
// would move under the mouse and we'd end up hovering another one than we wanted (the "jitter" problem).
// Rows keep a fixed height, so the list stays still.

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Link from './TransitionLink' // our Link: same as React Router's, with the board transition
import { CATEGORIES as SERVICES } from '../data/services'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// One simple line icon per category (24×24 SVG paths), keyed by the category id.
// (In this file, one "service" = one category: we import CATEGORIES under the name SERVICES.)
const ICONS = {
  visas: 'M4 4h12l4 4v12H4zM8 10h8M8 14h8M8 18h5',
  immigration: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  travel: 'M3 11.5l18-8-7.5 18-2.5-7.5z',
  forex: 'M4 7h16v10H4zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M7 10v4M17 10v4',
  passport: 'M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6M9 17h6',
}

// Same breakpoint as the rest of the CSS (760px).
const MOBILE = '(max-width: 760px)'

export default function Services() {
  const root = useRef(null)
  const [active, setActive] = useState(0) // desktop: the service shown in the panel (the first one by default)
  const [open, setOpen] = useState(-1) // mobile: the accordion row that is open (-1 = none)
  const [mobile, setMobile] = useState(false)

  // ---- Are we on a small screen? We listen to the media query so it updates when the window is resized.
  // (We start with false and check in an effect, because `window` doesn't exist when the page
  // is pre-rendered on the server, which we'll do later for Google.)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE)
    const update = () => setMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // ---- Light entrance, played once when the section comes into view (same as About).
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(root.current.querySelectorAll('.section-head > *, .svc-panel-body, .svc-row'), {
          y: 30,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
        })
      })
    },
    { scope: root }
  )

  // ---- When the active service changes (desktop): animate the panel and move the gold bar.
  // useGSAP with `dependencies` runs again every time `active` changes.
  // It runs BEFORE the browser paints, so the new icon never flashes before its fade-in starts.
  // revertOnUpdate: false = don't undo the previous animation's end state (the bar must stay where it went).
  useGSAP(
    () => {
      if (mobile) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const row = root.current.querySelectorAll('.svc-row')[active]
      const bar = root.current.querySelector('.svc-bar')
      if (!row || !bar) return

      // The gold bar takes the position and height of the active row.
      // overwrite: 'auto' = if the mouse moves fast, the new tween takes over the old one smoothly.
      gsap.to(bar, { y: row.offsetTop, height: row.offsetHeight, duration: reduce ? 0 : 0.45, ease: 'power3.out', overwrite: 'auto' })

      if (reduce) return
      // The panel: the icon pops in, the ring turns a little more, the texts slide up.
      gsap.fromTo('.svc-icon', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)', overwrite: 'auto' })
      gsap.to('.svc-ring', { rotation: '+=35', duration: 0.8, ease: 'power2.out' }) // '+=35' = 35° more than where it is now
      gsap.fromTo('.svc-panel-text > *', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out', overwrite: 'auto' })
    },
    { scope: root, dependencies: [active, mobile], revertOnUpdate: false }
  )

  // ---- Coming from the globe story: the clicked service becomes the active one,
  // we scroll to the section, then its row title briefly turns gold.
  // (The story sends a 'show-service' event with the service id, see goToService in GlobeStory.jsx.)
  useEffect(() => {
    const highlight = contextSafe((el) => {
      gsap.timeline()
        .to(el, { color: '#f0b82d', duration: 0.4, ease: 'power1.out' })
        .to(el, { color: getComputedStyle(el.parentElement).color, duration: 1.2, ease: 'power1.inOut', clearProps: 'color' }, '+=0.6')
    })

    const onShow = (e) => {
      const i = SERVICES.findIndex((s) => s.id === e.detail.id)
      if (i < 0) return
      setActive(i)
      setOpen(i)
      const row = root.current.querySelectorAll('.svc-row')[i]

      // We start the highlight once the scroll is over (the browser fires 'scrollend'),
      // with a timer as a backup for older browsers. `done` makes sure it only runs once.
      let done = false
      const run = () => {
        if (done) return
        done = true
        window.removeEventListener('scrollend', run)
        highlight(row.querySelector('.svc-row-title'))
      }
      window.addEventListener('scrollend', run)
      setTimeout(run, 2500)
      // block: 'center' = stop with the row in the middle of the screen.
      row.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.addEventListener('show-service', onShow)
    return () => window.removeEventListener('show-service', onShow)
  }, [contextSafe])

  const s = SERVICES[active]

  return (
    <section className="services band" id="services" ref={root}>
      {/* ---- First row: the label and the section title, across the full width */}
      <div className="section-head">
        <p className="kicker">Services</p>
        <h2>Everything for your trip, in one place</h2>
      </div>

      {/* ---- Second row: the split (panel on the left, list on the right) */}
      <div className="svc-wrap">
        {/* Left: the panel showing the active service (desktop only) */}
        <div className="svc-panel">
          {/* aria-live="polite": screen readers announce the new content when the active service changes */}
          <div className="svc-panel-body" aria-live="polite">
            <div className="svc-planet" aria-hidden="true">
              <span className="svc-ring" />
              <svg className="svc-icon" viewBox="0 0 24 24" width="84" height="84">
                <path d={ICONS[s.id]} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {/* key={s.id}: React rebuilds this block when the service changes, so GSAP animates fresh elements */}
            <div className="svc-panel-text" key={s.id}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className="chips">
                {s.items.map((item) => <li key={item.title}>{item.title}</li>)}
              </ul>
              <Link className="svc-more" to={s.path}>View the page <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>

        {/* Right: the list of services */}
        <div className="svc-list-wrap">
          {/* The gold bar that slides to the active row (desktop). GSAP sets its position and height.
              It sits next to the <ul>, not inside: a <ul> may only contain <li>. */}
          <div className="svc-bar" aria-hidden="true" />
          <ul className="svc-list">

          {SERVICES.map((item, i) => (
            <li className={'svc-row' + (i === active ? ' is-active' : '') + (i === open ? ' is-open' : '')} id={'service-' + item.id} key={item.id}>
              {mobile ? (
                // Mobile: the row is a button that opens or closes its details (accordion).
                <>
                  <button
                    type="button"
                    className="svc-row-btn"
                    aria-expanded={i === open}
                    aria-controls={'svc-details-' + item.id}
                    onClick={() => setOpen(i === open ? -1 : i)}
                  >
                    <span className="svc-row-title">{item.title}</span>
                    <span className="svc-row-plus" aria-hidden="true" />
                  </button>
                  {i === open && (
                    <div className="svc-details" id={'svc-details-' + item.id}>
                      <p>{item.text}</p>
                      <ul className="chips">{item.items.map((x) => <li key={x.title}>{x.title}</li>)}</ul>
                      <Link className="svc-more" to={item.path}>View the page <span aria-hidden="true">→</span></Link>
                    </div>
                  )}
                </>
              ) : (
                // Desktop: the row is a link to the service page. Hover or keyboard focus makes it active.
                <Link
                  className="svc-row-link"
                  to={item.path}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="svc-row-title">{item.title}</span>
                  <span className="svc-row-text">{item.text}</span>
                  <span className="svc-row-arrow" aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
