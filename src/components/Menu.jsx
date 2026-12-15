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
//   2. the letter flips, played fresh every time we open (they don't need to play backward).

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useLocation } from 'react-router-dom'
import { useTransitionNavigate } from './PageTransition'
import { CONTACT, whatsappLink } from '../data/contact'
import OfficeLinks from './OfficeLinks'

// One "flight" per link. `target` is the id of the section we scroll to.
const FLIGHTS = [
  { label: 'HOME', target: 'top' },
  { label: 'SERVICES', target: 'services' },
  { label: 'DESTINATIONS', target: 'destinations' },
  { label: 'HOW IT WORKS', target: 'process' },
  { label: 'ABOUT US', target: 'about' },
  { label: 'FAQ', target: 'faq' },
  { label: 'CONTACT', target: 'contact' },
]

// Every column has a fixed number of flaps, like a real board.
// Shorter texts are padded with spaces (padEnd), so all rows line up.
const WIDTH = { time: 5, dest: 12, gate: 2, status: 10 }

// The characters a flap can show while it spins.
const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// The board's clock shows the time in India, where the agency is (not the visitor's own time).
const indiaTime = (date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(date)

// Builds the board rows when we open the menu.
// Departure times start at the next 5-minute mark and go up by 15 minutes, so the board looks alive.
// The section in view gets "BOARDING", Contact gets "FINAL CALL" (a little nudge), the rest "ON TIME".
function buildRows(current) {
  const first = Math.ceil(Date.now() / 300000) * 300000 // next multiple of 5 min, in ms
  return FLIGHTS.map((f, i) => {
    const status = f.target === current ? 'BOARDING' : f.target === 'contact' ? 'FINAL CALL' : 'ON TIME'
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

// Which section are we looking at? The last one whose top is above 40% of the screen.
function currentSection() {
  let current = 'top'
  for (const f of FLIGHTS) {
    const el = document.getElementById(f.target)
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = f.target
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
    const boardRows = root.current.querySelectorAll('.board-row')
    boardRows.forEach((row, r) => {
      row.querySelectorAll('.flap').forEach((flap, c) => {
        const final = flap.dataset.char
        const spins = 4 + Math.floor(Math.random() * 6) // 4 to 9 random letters before stopping
        // We don't animate a property here: we just need a clock that "ticks" `spins` times.
        // An empty tween with repeat does that, and onRepeat runs on every tick.
        gsap.to({}, {
          duration: 0.055,
          repeat: spins,
          delay: r * 0.07 + c * 0.012,
          onRepeat: () => {
            flap.textContent = final === ' ' ? ' ' : CHARSET[Math.floor(Math.random() * CHARSET.length)]
            gsap.fromTo(flap, { rotationX: -80 }, { rotationX: 0, duration: 0.05, ease: 'none' })
          },
          onComplete: () => {
            flap.textContent = final // always end on the real letter
            gsap.fromTo(flap, { rotationX: -80 }, { rotationX: 0, duration: 0.08, ease: 'power1.out' })
          },
        })
      })
    })
  })

  // ---- Open / close
  const openMenu = () => {
    setRows(buildRows(currentSection())) // fresh times + "BOARDING" on the current section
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

  const { pathname } = useLocation()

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

  const go = (e, target) => {
    e.preventDefault()
    // On another page (a service page, the 404...), the sections aren't there:
    // we go to the home page with the section in the address ("/#contact"),
    // and App.jsx scrolls to it once the home page is shown.
    if (pathname !== '/') {
      setOpen(false)
      navigate(target === 'top' ? '/' : '/#' + target)
      return
    }
    pendingTarget.current = target
    if (open) setOpen(false)
    else {
      // Links in the top bar work even when the board is closed.
      pendingTarget.current = null
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div ref={root}>
      {/* The top bar. At the top of the page it's open and transparent; once we scroll,
          it shrinks into a dark floating capsule (class is-capsule, see the effect above and styles.css). */}
      <header className={'nav' + (capsule ? ' is-capsule' : '')}>
        <div className="nav-inner">
          <a className="brand" href="/" onClick={(e) => go(e, 'top')}>
            <img src="/logo.png" alt="" width="40" height="40" />
            <span>Abroad <em>Travel</em></span>
          </a>
          <div className="nav-actions">
            <a className="btn btn-sm nav-cta" href="#contact" onClick={(e) => go(e, 'contact')}>Contact us</a>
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
              <li key={r.target}>
                {/* The whole row is one link. aria-label gives screen readers the plain name,
                    since the flaps are just decoration for them. */}
                <a
                  className={'board-row' + (r.status === 'BOARDING' ? ' is-boarding' : '') + (r.status === 'FINAL CALL' ? ' is-final' : '')}
                  href={'/#' + r.target}
                  aria-label={r.label.toLowerCase() + (r.status === 'BOARDING' ? ' (current section)' : '')}
                  aria-current={r.status === 'BOARDING' ? 'location' : undefined}
                  onClick={(e) => go(e, r.target)}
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
          <p><span>Follow</span><a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram ↗</a></p>
        </div>
      </div>
    </div>
  )
}
