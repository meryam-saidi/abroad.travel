// The services grid, right after the globe story.
// The globe shows the services as a journey; this section lists them clearly,
// for visitors who scroll fast and for Google, which reads text better than a canvas.
//
// Two new techniques here:
//   1. ScrollTrigger.batch(): cards appear in small groups as they enter the screen.
//   2. A 3D tilt on hover, made smooth with gsap.quickTo().

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SERVICES } from '../data/services'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// One simple line icon per service (24×24 SVG paths), keyed by the service id.
const ICONS = {
  tours: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6',
  study: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  tourist: 'M4 4h12l4 4v12H4zM8 10h8M8 14h8M8 18h5',
  immigration: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  tickets: 'M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v10',
  forex: 'M4 7h16v10H4zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M7 10v4M17 10v4',
  passport: 'M6 3h12v18H6zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6M9 17h6',
}

// "Enquire" tells the contact form which service we're interested in, then scrolls to it.
// The two components don't know each other, so we use a custom browser event:
// Services shouts "enquire: Study visa", and the form (which listens for it) preselects it.
const enquire = (e, title) => {
  e.preventDefault()
  window.dispatchEvent(new CustomEvent('enquire', { detail: { purpose: title } }))
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
}

export default function Services() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray('.service-card', root.current)
        // Hide the cards first; batch() will reveal them.
        gsap.set(cards, { autoAlpha: 0, y: 60 })

        // ScrollTrigger.batch() creates one trigger per card, but groups the ones
        // that enter the screen at (almost) the same moment, and gives us that group (`batch`).
        // So a row of 3 cards animates together with a stagger, instead of 3 separate pops.
        ScrollTrigger.batch(cards, {
          start: 'top 85%',
          once: true, // animate only the first time, then the triggers are removed
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 }),
        })

        // Title of the section
        gsap.from(root.current.querySelector('.section-head'), {
          y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
        })
      })

      // The tilt only makes sense with a mouse: '(hover: hover)' is false on phones and tablets.
      mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray('.service-card', root.current)
        const cleanups = cards.map((card) => {
          // gsap.quickTo() creates a reusable function that tweens ONE property to a new value.
          // pointermove fires dozens of times per second: creating a new gsap.to() each time
          // would be wasteful, while quickTo just retargets the same tween. Smooth and cheap.
          const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' })
          const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' })
          gsap.set(card, { transformPerspective: 800 }) // the "distance" of the 3D view: smaller = stronger effect

          const move = (e) => {
            const r = card.getBoundingClientRect()
            // Pointer position inside the card, from -0.5 (left/top) to 0.5 (right/bottom).
            const x = (e.clientX - r.left) / r.width - 0.5
            const y = (e.clientY - r.top) / r.height - 0.5
            // Pointer at the top → the top edge tilts away from us (positive rotationX), and so on.
            rx(-y * 10)
            ry(x * 10)
            // We also pass the position to the CSS, which moves a soft light under the pointer (--mx / --my).
            card.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
            card.style.setProperty('--my', `${(y + 0.5) * 100}%`)
          }
          const leave = () => { rx(0); ry(0) }
          card.addEventListener('pointermove', move)
          card.addEventListener('pointerleave', leave)
          return () => {
            card.removeEventListener('pointermove', move)
            card.removeEventListener('pointerleave', leave)
          }
        })
        return () => cleanups.forEach((c) => c())
      })
    },
    { scope: root }
  )

  return (
    <section className="services band" id="services" ref={root}>
      <div className="section-head">
        <p className="kicker">Services</p>
        <h2>Everything for your trip, in one place</h2>
        <p>From the first visa question to the day you land, one team handles it all.</p>
      </div>

      <ul className="service-grid">
        {SERVICES.map((s) => (
          <li className="service-card" key={s.id}>
            <svg className="service-icon" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d={ICONS[s.id]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <ul className="service-includes">
              {s.includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a className="service-link" href="#contact" onClick={(e) => enquire(e, s.title)}>
              Enquire <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
