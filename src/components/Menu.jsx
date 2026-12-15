// The top bar (logo + contact) and the menu, styled as an airport DEPARTURES BOARD.
//
// - The menu button is a small "✈ Menu" pill: bottom right on desktop (so it doesn't cover the globe),
//   bottom center on mobile (easy to reach with the thumb).
// - Opening it shows a departures board: each link is a "flight" (time, destination, gate, status),
//   and the letters flip through random characters before landing on the right one,
//   like the old split-flap boards in train stations and airports.
// - The section we're currently looking at is marked "BOARDING".
//
// Two animations work together:
//   1. a paused timeline for the overlay and the board (play to open, reverse to close, like before);
//   2. the letter flips (flaps.js), played fresh every time we open (they don't need to play backward).

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useLocation } from 'react-router-dom'
import { useTransitionNavigate } from './PageTransition'
import { CONTACT, whatsappLink } from '../data/contact'
import OfficeLinks from './OfficeLinks'
import { flipFlaps } from './flaps'

// One "flight" per link. Two kinds:
// - path:    a page of the site (we change page, with the board transition)
// - section: a section id. "about" only exists on the home page; "contact" exists on every page
//            (each inner page has its own form), so CONTACT goes to the form of the page we're on.
// Destinations, How it works and FAQ are not here anymore: they're on the home page (by scrolling),
// every inner page has its own steps and FAQ, and the footer still links them.
const FLIGHTS = [
  { id: 'home', label: 'HOME', path: '/' },
  { id: 'visas', label: 'VISAS', path: '/visas' },
  { id: 'immigration', label: 'IMMIGRATION', path: '/immigration' },
  { id: 'travel', label: 'TRAVEL', path: '/travel' },
  { id: 'forex', label: 'MONEY EXCHANGE', path: '/money-exchange' },
  { id: 'passport', label: 'PASSPORT', path: '/passport' },
  { id: 'about', label: 'ABOUT US', section: 'about' },
  { id: 'contact', label: 'CONTACT', section: 'contact' },
]

// Every column has a fixed number of flaps, like a real board.
// Shorter texts are padded with spaces (padEnd), so all rows line up.
// dest is 14 wide so "MONEY EXCHANGE" fits.
const WIDTH = { time: 5, dest: 14, gate: 2, status: 10 }


// The board's clock shows the time in India, where the agency is (not the visitor's own time).
const indiaTime = (date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(date)

// Builds the board rows when we open the menu.
// Departure times start at the next 5-minute mark and go up by 15 minutes, so the board looks alive.
// The current page (or home section) gets "BOARDING", Contact gets "FINAL CALL" (a little nudge), the rest "ON TIME".
function buildRows(current) {
  const first = Math.ceil(Date.now() / 300000) * 300000 // next multiple of 5 min, in ms
  return FLIGHTS.map((f, i) => {
    const status = f.id === current ? 'BOARDING' : f.id === 'contact' ? 'FINAL CALL' : 'ON TIME'
    return {
      ...f,
      status,
      cells: {
        time: indiaTime(first + i * 15 * 60000),
        dest: f.label,
        gate: String(i + 1).padStart(2, '0'),
        status,
      },
    }
  })
}

// Which flight is "BOARDING", i.e. where are we?
// - On an inner page: the flight of that page. A visa type page (/visas/study-visa) belongs to VISAS,
//   so we check if the address STARTS with the flight's path.
// - On the home page: the section in view among Home / About us / Contact
//   (the last one whose top is above 40% of the screen).
function currentFlight(pathname) {
  if (pathname !== '/') {
    const page = FLIGHTS.find((f) => f.path && f.path !== '/' && pathname.startsWith(f.path))
    return page ? page.id : null
  }
  let current = 'home'
  for (const f of FLIGHTS) {
    const el = f.section && document.getElementById(f.section)
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = f.id
  }
  return current
}

// A row of flaps for one column. Each letter is its own <span> (one flap).
// The real letter is stored in data-char: the animation reads it to know where to stop.
function Flaps({ text, size }) {
  return (
    <span className="flaps" aria-hidden="true">
      {text.padEnd(size, ' ').slice(0, size).split('').map((ch, i) => (
        <span className="flap" data-char={ch} key={i}>{ch}</span>
      ))}
    </span>
  )
}

export default function Menu() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation() // the current page's address, e.g. "/visas"
  const [rows, setRows] = useState(() => buildRows('top'))
  const [clock, setClock] = useState(() => indiaTime(Date.now()))
  const root = useRef(null)
  const pill = useRef(null)
  const tl = useRef(null)
  const pendingTarget = useRef(null)

  // ---- 1. The overlay + board timeline, built once and paused
  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power3.out' } })
        .fromTo(q('.overlay'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'none' })
        // The board rises from where the pill is, as if the pill unfolded into it.
        // The point it grows from (transform-origin) is set in the CSS, because the pill
        // isn't in the same place on desktop (bottom right) and mobile (bottom center).
        .fromTo(q('.board'), { y: 80, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.6 }, '<0.05')
        .fromTo(q('.menu-contact'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 }, '-=0.2')
        // The pill's plane turns into a ✕ (rotates 45°: the plane's wings make the cross shape).
        .to(q('.pill-icon'), { rotate: 45, duration: 0.4 }, 0)
    },
    { scope: root }
  )

  // ---- 2. The split-flap effect
  // For each flap: a few quick random characters, then the real one. Each change comes with
  // a tiny flip (rotationX from -80° back to 0), which is what makes it feel mechanical.
  // Rows start one after another, and inside a row the flaps go left to right.
  // contextSafe: these tweens are created after mount (on open), so we let useGSAP track them.
  const flipAll = contextSafe(() => {
    // The flap effect itself lives in flaps.js (shared with the loader and the page transition).
    // Here we only decide the rhythm: rows start one after another (0.07 s apart),
    // and the menu's flaps spin a bit longer (4 to 9 letters) than the transition's.
    root.current.querySelectorAll('.board-row').forEach((row, r) => {
      flipFlaps(row.querySelectorAll('.flap'), { delay: r * 0.07, stagger: 0.012, spins: [4, 9], tick: 0.055 })
    })
  })

  // ---- Open / close
  const openMenu = () => {
    setRows(buildRows(currentFlight(pathname))) // fresh times + "BOARDING" on where we are
    setClock(indiaTime(Date.now()))
    setOpen(true)
  }

  useEffect(() => {
    if (!tl.current) return
    const html = document.documentElement
    if (open) {
      tl.current.timeScale(1).play()
      html.style.overflow = 'hidden' // lock the page behind the board
      flipAll()
      // Focus the first flight for keyboard users (after a tiny delay: hidden elements can't take focus).
      gsap.delayedCall(0.05, () => root.current?.querySelector('.board-row')?.focus({ preventScroll: true }))
    } else {
      tl.current.timeScale(1.6).reverse()
      html.style.overflow = ''
      if (pendingTarget.current) {
        const el = document.getElementById(pendingTarget.current)
        pendingTarget.current = null
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // The clock ticks while the board is open.
  useEffect(() => {
    if (!open) return
    const id = setInterval(() => setClock(indiaTime(Date.now())), 10000)
    return () => clearInterval(id)
  }, [open])

  // Escape closes the board and gives the focus back to the pill.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); pill.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // ---- The floating capsule: on as soon as we've scrolled more than 80px, on every page.
  // A plain scroll listener is enough here. { passive: true } tells the browser we never block
  // the scroll in this function, so scrolling stays smooth.
  const [capsule, setCapsule] = useState(false)
  useEffect(() => {
    const update = () => setCapsule(window.scrollY > 80)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const navigate = useTransitionNavigate() // changes page with the board transition

  // Where a link takes us. { path } = a page, { section } = a section id.
  const go = (e, { path, section }) => {
    e.preventDefault()

    // 1. A section that exists on THIS page (Contact on any page, About on the home page): we scroll to it.
    // 2. A link to the page we're already on (e.g. HOME while on the home page): we scroll to the top.
    const sameSpot = section ? document.getElementById(section) && section : path === pathname && 'top'
    if (sameSpot) {
      if (open) {
        pendingTarget.current = sameSpot // the scroll happens once the board is closed (see the effect above)
        setOpen(false)
      } else {
        document.getElementById(sameSpot)?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }

    // 3. Otherwise: another page. A section that isn't here (About from an inner page) is on the home page,
    // so we go to "/#about" and App.jsx scrolls to it. The change goes through the board transition.
    setOpen(false)
    navigate(section ? '/#' + section : path)
  }

  return (
    <div ref={root}>
      {/* The top bar. At the top of the page it's open and transparent; once we scroll,
          it shrinks into a dark floating capsule (class is-capsule, see the effect above and styles.css). */}
      <header className={'nav' + (capsule ? ' is-capsule' : '')}>
        <div className="nav-inner">
          <a className="brand" href="/" onClick={(e) => go(e, { path: '/' })}>
            <img src="/logo.png" alt="" width="40" height="40" />
            <span>Abroad <em>Travel</em></span>
          </a>
          <div className="nav-actions">
            <a className="btn btn-sm nav-cta" href="#contact" onClick={(e) => go(e, { section: 'contact' })}>Contact us</a>
          </div>
        </div>
      </header>

      {/* The pill: opens and closes the board. It stays above the overlay, so it's also the close button. */}
      <button
        ref={pill}
        className={'menu-pill' + (open ? ' is-open' : '')}
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        {/* A plane seen from above, pointing up. Rotated 45° it reads as an ✕. */}
        <svg className="pill-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 2c.8 0 1.3.9 1.3 2v5.2l7.7 4.6v2l-7.7-2.3V18l2.2 1.7V21L12 20l-3.5 1v-1.3l2.2-1.7v-4.5L3 15.8v-2l7.7-4.6V4c0-1.1.5-2 1.3-2z" fill="currentColor" />
        </svg>
        <span>{open ? 'Close' : 'Menu'}</span>
      </button>

      <div className="overlay" id="site-menu" aria-hidden={!open}>
        <div className="board" role="navigation" aria-label="Main">
          <div className="board-head">
            <p className="board-title">Departures</p>
            <p className="board-clock">India <b>{clock}</b></p>
          </div>

          {/* Column titles (hidden on small screens, where only the destination is shown) */}
          <div className="board-cols" aria-hidden="true">
            <span className="c-time">Time</span>
            <span className="c-dest">Destination</span>
            <span className="c-gate">Gate</span>
            <span className="c-status">Status</span>
          </div>

          <ul className="board-rows">
            {rows.map((r) => (
              <li key={r.id}>
                {/* The whole row is one link. aria-label gives screen readers the plain name,
                    since the flaps are just decoration for them. */}
                <a
                  className={'board-row' + (r.status === 'BOARDING' ? ' is-boarding' : '') + (r.status === 'FINAL CALL' ? ' is-final' : '')}
                  href={r.path || '/#' + r.section}
                  aria-label={r.label.toLowerCase() + (r.status === 'BOARDING' ? ' (current section)' : '')}
                  aria-current={r.status === 'BOARDING' ? 'location' : undefined}
                  onClick={(e) => go(e, r)}
                >
                  <span className="c-time"><Flaps text={r.cells.time} size={WIDTH.time} /></span>
                  <span className="c-dest"><Flaps text={r.cells.dest} size={WIDTH.dest} /></span>
                  <span className="c-gate"><Flaps text={r.cells.gate} size={WIDTH.gate} /></span>
                  <span className="c-status"><Flaps text={r.cells.status} size={WIDTH.status} /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="menu-contact">
          <p><span>Call</span><a href={'tel:+' + CONTACT.whatsappNumber}>{CONTACT.phone}</a></p>
          <p><span>WhatsApp</span><a href={whatsappLink()} target="_blank" rel="noreferrer">Chat with an advisor</a></p>
          <p><span>Email</span><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a></p>
          <div><span>Visit</span><OfficeLinks /></div>
          {/* Social links side by side, under one "Follow" label */}
          <p className="follow"><span>Follow</span><a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={CONTACT.youtube} target="_blank" rel="noreferrer">YouTube ↗</a></p>
        </div>
      </div>
    </div>
  )
}
