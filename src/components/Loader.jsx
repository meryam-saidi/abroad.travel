// The loader, shown only on the FIRST visit of the session, while the site loads (about 1 second).
// The logo's planet with its ring turning, and "ABROAD TRAVEL" flipping into place like the departures board.
//
// Two rules so it never gets annoying:
// - it leaves as soon as the page has loaded (minimum 1.1 s so the animation can finish, maximum 3 s),
// - it's remembered in sessionStorage: the next pages and reloads of the same visit skip it.
//   (A small script in index.html hides it even before React starts, so returning visitors never see a flash.)
import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { flipFlaps, toFlapChars } from './flaps'

gsap.registerPlugin(useGSAP)

const KEY = 'at-loader-seen'

export default function Loader() {
  const root = useRef(null)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      // Already seen during this visit (index.html put the class on <html>): remove the loader right away.
      if (document.documentElement.classList.contains('no-loader')) return setDone(true)
      try { sessionStorage.setItem(KEY, '1') } catch { /* private mode: no storage, the loader just shows again */ }

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const q = gsap.utils.selector(root)
      const landed = reduce ? 0 : flipFlaps(q('.flap'), { delay: 0.2, stagger: 0.04, spins: [3, 6], tick: 0.05 })

      // The page is "loaded" when the browser fires the load event (images, fonts...).
      // A Promise is a value that arrives later: here, "the page has loaded".
      const loaded = new Promise((resolve) => {
        if (document.readyState === 'complete') resolve()
        else window.addEventListener('load', resolve, { once: true })
      })
      const minTime = new Promise((r) => setTimeout(r, Math.max(1100, landed * 1000 + 250)))
      const maxTime = new Promise((r) => setTimeout(r, 3000))

      // Leave when BOTH the page is loaded and the minimum time has passed, or at 3 s whatever happens.
      Promise.race([Promise.all([loaded, minTime]), maxTime]).then(() => {
        gsap.timeline({ onComplete: () => setDone(true) })
          .to(q('.loader-inner'), { scale: 1.08, autoAlpha: 0, duration: 0.45, ease: 'power2.in' })
          .to(root.current, { autoAlpha: 0, duration: 0.4, ease: 'none' }, '-=0.15')
      })
    },
    { scope: root }
  )

  if (done) return null // once finished, the loader is removed from the page entirely

  return (
    <div className="loader" ref={root} role="status" aria-label="Loading Abroad Travel">
      <div className="loader-inner">
        <div className="loader-planet" aria-hidden="true">
          <span className="loader-ring" />
        </div>
        <p className="loader-name" aria-hidden="true">
          <span className="flaps">{toFlapChars('Abroad Travel').map((ch, i) => <span className="flap" data-char={ch} key={i}>{ch}</span>)}</span>
        </p>
      </div>
    </div>
  )
}
