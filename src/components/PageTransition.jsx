// The page transition: when we go to another page, the screen becomes the departures board for a moment,
// flips to "NOW BOARDING · <page name>", then opens onto the new page.
//
// The tricky part: the animation must cover the screen BEFORE the page changes, and uncover it AFTER.
// So links don't change page directly anymore: they ask this component to do it (see TransitionLink.jsx).
//
// How the pieces talk to each other: React "context". The provider below holds the `go(to)` function,
// and any component inside it can grab that function with useTransitionNavigate(), without passing props down.
import { createContext, useContext, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CATEGORIES, VISA_TYPES } from '../data/services'
import { flipFlaps, toFlapChars } from './flaps'
import { LEGAL_PAGES } from '../data/legal'

gsap.registerPlugin(useGSAP)

const TransitionContext = createContext(null)

// The other components call this to get the go(to) function.
export const useTransitionNavigate = () => useContext(TransitionContext)

// The name shown on the board for an address.
const SECTIONS = { services: 'Services', destinations: 'Destinations', process: 'How it works', about: 'About us', faq: 'FAQ', contact: 'Contact' }
function labelFor(to) {
  const [path, hash] = to.split('#')
  if ((path === '/' || path === '') && hash && SECTIONS[hash]) return SECTIONS[hash]
  if (path === '/' || path === '') return 'Home'
  const category = CATEGORIES.find((c) => c.path === path)
  if (category) return category.title
  const visa = VISA_TYPES.find((v) => path === `/visas/${v.slug}`)
  if (visa) return visa.title
  const legal = Object.values(LEGAL_PAGES).find((p) => p.path === path)
  if (legal) return legal.title.length > 18 ? 'Stay safe' : legal.title // the board shows 18 letters at most
  return 'Abroad Travel'
}

const SIZE = 18 // number of flaps for the page name (the longest names fit)

export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const root = useRef(null)
  const busy = useRef(false) // ignore clicks while a transition is already playing
  const [label, setLabel] = useState('')
  const [run, setRun] = useState(null) // { to, id }: changing it starts the animation below

  const go = (to) => {
    const targetPath = to.split('#')[0] || '/'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Same page (only the #section changes), or animations turned off: no board, just go.
    if (targetPath === pathname || reduce) return navigate(to)
    if (busy.current) return
    busy.current = true
    setLabel(labelFor(to))
    setRun({ to, id: Date.now() })
  }

  // Runs after React has rendered the new label into the flaps (dependencies: [run]).
  useGSAP(
    () => {
      if (!run) return
      const q = gsap.utils.selector(root)
      const flaps = q('.pt-name .flap, .pt-small .flap')
      const tl = gsap.timeline()
      tl.set(root.current, { autoAlpha: 1 })
        .fromTo(q('.pt-panel'), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, 0)
        .fromTo(q('.pt-bg'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' }, 0)
      const landed = flipFlaps(flaps, { delay: 0.15 })
      // Once the name has landed, the screen is fully covered: we change page behind it…
      tl.call(() => navigate(run.to), null, landed + 0.15)
        // …then open the board onto the new page.
        .to(q('.pt-panel'), { y: -30, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, landed + 0.35)
        .to(q('.pt-bg'), { autoAlpha: 0, duration: 0.35, ease: 'none' }, landed + 0.45)
        .set(root.current, { autoAlpha: 0 })
        .call(() => { busy.current = false })
    },
    { dependencies: [run], scope: root }
  )

  return (
    <TransitionContext.Provider value={go}>
      {children}
      {/* The overlay, hidden until a transition plays. aria-hidden: it's decoration, the new page is what matters. */}
      <div className="pt" ref={root} aria-hidden="true">
        <div className="pt-bg" />
        <div className="pt-panel">
          <p className="pt-small">
            <span className="flaps">{toFlapChars('Now boarding').map((ch, i) => <span className="flap" data-char={ch} key={i}>{ch}</span>)}</span>
          </p>
          <p className="pt-name">
            {/* key={run?.id}: new flap elements on every transition, so each one starts fresh */}
            <span className="flaps" key={run?.id}>{toFlapChars(label, SIZE).map((ch, i) => <span className="flap" data-char={ch} key={i}>{ch}</span>)}</span>
          </p>
        </div>
      </div>
    </TransitionContext.Provider>
  )
}
