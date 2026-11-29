// The top bar (logo + contact + burger) and the full-screen menu it opens.
//
// The idea: we build ONE small GSAP timeline for the opening animation, once,
// and keep it paused. Opening the menu = tl.play(), closing it = tl.reverse().
// The closing animation is the opening one played backward, so we never write it twice,
// and if someone clicks again mid-animation, it just turns around smoothly from where it is.
//
// React keeps track of whether the menu is open (`open` state), and GSAP only animates.

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// The menu links. `target` is the id of the section we scroll to.
// For now they all point to sections of the home page; we'll switch to real pages later.
const LINKS = [
  { label: 'Home', target: 'top' },
  { label: 'Services', target: 'services' },
  { label: 'About us', target: 'about' },
  { label: 'Contact', target: 'contact' },
]

// Placeholder contact details until the client sends the real ones.
const CONTACT = {
  phone: '+91 00000 00000',
  whatsapp: 'https://wa.me/910000000000',
  address: 'Haryana, India',
}

export default function Menu() {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const burger = useRef(null)
  const tl = useRef(null)
  // When a link is clicked, we remember where to go, close the menu,
  // and only scroll once the page is unlocked (see the effect below).
  const pendingTarget = useRef(null)

  // ---- Build the timeline once, paused
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)

      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power3.out' } })
        // 1. The overlay opens like a circle growing from the burger (top-right corner).
        //    clip-path: circle(radius at x y) only shows what's inside that circle.
        //    Radius 0% = nothing visible, 150% = big enough to cover the whole screen.
        //    autoAlpha also switches visibility, so when the menu is closed its links
        //    can't be reached with the Tab key.
        .fromTo(
          q('.overlay'),
          { autoAlpha: 0, clipPath: 'circle(0% at calc(100% - 40px) 34px)' },
          { autoAlpha: 1, clipPath: 'circle(150% at calc(100% - 40px) 34px)', duration: 0.8, ease: 'power3.inOut' }
        )
        // 2. The burger's 3 lines turn into an ✕, at the same time ('<').
        //    The top and bottom lines move to the middle and rotate in opposite directions,
        //    the middle one fades out.
        .to(q('.burger .l1'), { y: 7, rotate: 45, duration: 0.4 }, '<')
        .to(q('.burger .l3'), { y: -7, rotate: -45, duration: 0.4 }, '<')
        .to(q('.burger .l2'), { scaleX: 0, autoAlpha: 0, duration: 0.2 }, '<')
        // 3. The links slide up one by one.
        //    Each link sits in a box with overflow: hidden, and starts 110% below it,
        //    so it looks like it's rising out of a slot (a "mask reveal").
        //    stagger: 0.08 = each link starts 0.08s after the previous one.
        .fromTo(q('.menu-link span'), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.08 }, '-=0.35')
        // 4. Then the contact strip and the orbit fade in.
        .fromTo(q('.menu-contact'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.4')
        .fromTo(q('.orbit'), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, '<')
    },
    { scope: root }
  )

  // ---- React to `open` changing: play or reverse, lock the page scroll, handle focus
  useEffect(() => {
    if (!tl.current) return
    const html = document.documentElement

    if (open) {
      tl.current.timeScale(1).play()
      // Lock the page behind the menu, so scrolling doesn't move the globe story.
      html.style.overflow = 'hidden'
      // Put the keyboard focus on the first link, so keyboard users land in the menu.
      // We wait a tiny bit: the browser refuses to focus an element that is still
      // visibility: hidden, and GSAP only makes the overlay visible on the next frame.
      gsap.delayedCall(0.05, () => root.current?.querySelector('.menu-link')?.focus({ preventScroll: true }))
    } else {
      // Closing is a bit faster than opening (timeScale 1.6 = 1.6× speed): feels snappier.
      tl.current.timeScale(1.6).reverse()
      html.style.overflow = ''
      // If we closed because a link was clicked, now that the page is unlocked we can scroll.
      if (pendingTarget.current) {
        const el = document.getElementById(pendingTarget.current)
        pendingTarget.current = null
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
      }
    }
  }, [open])

  // ---- Escape closes the menu, and gives the focus back to the burger
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        burger.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey) // cleanup when the menu closes
  }, [open])

  const go = (e, target) => {
    // We handle the scroll ourselves (in the effect above), so we stop the browser's default jump.
    e.preventDefault()
    pendingTarget.current = target
    setOpen(false)
  }

  return (
    <div ref={root}>
      <header className="nav">
        <a className="brand" href="#top" onClick={(e) => go(e, 'top')}>
          <img src="./logo.png" alt="" width="40" height="40" />
          <span>Abroad <em>Travel</em></span>
        </a>

        <div className="nav-actions">
          {/* Desktop: a full button. Mobile: hidden by the CSS, replaced by the icon below. */}
          <a className="btn btn-sm nav-cta" href="#contact" onClick={(e) => go(e, 'contact')}>Contact us</a>
          <a className="nav-icon" href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
            {/* A simple chat bubble icon */}
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </a>

          {/* aria-expanded tells screen readers whether the menu is open.
              aria-controls links the button to the menu it opens. */}
          <button
            ref={burger}
            className="burger"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="l1" />
            <span className="l2" />
            <span className="l3" />
          </button>
        </div>
      </header>

      <div className="overlay" id="site-menu" aria-hidden={!open}>
        {/* Decoration: a ring like the one around the planet in the logo, turning slowly (CSS animation) */}
        <svg className="orbit" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <linearGradient id="orbitGrad" x1="0" x2="1">
              <stop offset="0" stopColor="#c2379a" />
              <stop offset="1" stopColor="#f0b82d" />
            </linearGradient>
          </defs>
          <circle cx="200" cy="200" r="90" fill="#1a2fa0" />
          <ellipse cx="200" cy="200" rx="185" ry="60" fill="none" stroke="url(#orbitGrad)" strokeWidth="6" strokeLinecap="round" strokeDasharray="700 500" />
        </svg>

        <nav aria-label="Main">
          <ul className="menu-links">
            {LINKS.map((l) => (
              <li key={l.target}>
                <a className="menu-link" href={'#' + l.target} onClick={(e) => go(e, l.target)}>
                  <span>{l.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-contact">
          <p><span>Call</span>{CONTACT.phone}</p>
          <p><span>WhatsApp</span><a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Chat with an advisor</a></p>
          <p><span>Visit</span>{CONTACT.address}</p>
          <p className="note">Contact details are placeholders.</p>
        </div>
      </div>
    </div>
  )
}
