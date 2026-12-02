// Client reviews, on an endless strip that slides slowly and pauses on hover.
//
// How an "infinite" marquee works: we render the list of reviews TWICE, side by side.
// We slide the whole strip left by exactly half its width (= one full list),
// then jump back to the start. At that moment the second copy sits exactly where
// the first one was, so the jump is invisible and it looks endless.

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// ⚠️ PLACEHOLDERS: replace with REAL reviews (ideally copied from the client's Google Business profile,
// with the reviewer's permission). Never publish made-up reviews: it's misleading, and clients check.
const REVIEWS = [
  { name: 'Reviewer name', trip: 'Study visa · Canada', text: 'Placeholder for a real client review, about two or three sentences long, describing their experience with the agency.' },
  { name: 'Reviewer name', trip: 'Tourist visa · Schengen', text: 'Placeholder for a real client review. Short and specific reviews work best: what they needed and how it went.' },
  { name: 'Reviewer name', trip: 'Tour package · Bali', text: 'Placeholder for a real client review, copied from Google with the date and the star rating they gave.' },
  { name: 'Reviewer name', trip: 'Air tickets', text: 'Placeholder for a real client review. Three to six reviews are enough for this strip.' },
  { name: 'Reviewer name', trip: 'Passport renewal', text: 'Placeholder for a real client review, ideally covering a different service than the others.' },
]

export default function Reviews() {
  const root = useRef(null)

  useGSAP(
    () => {
      const strip = root.current.querySelector('.marquee-strip')
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // xPercent: -50 = move left by 50% of the strip's own width (one copy of the list).
        // repeat: -1 = forever. ease: 'none' = constant speed, no slowing down at the ends.
        const loop = gsap.to(strip, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })

        // To pause smoothly instead of freezing, we tween the loop's speed (timeScale)
        // down to 0, and back to 1 when the pointer leaves. A tween animating another tween!
        const slow = () => gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true })
        const go = () => gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true })
        strip.addEventListener('pointerenter', slow)
        strip.addEventListener('pointerleave', go)
        // Keyboard users: pause too when a link inside gets focus.
        strip.addEventListener('focusin', slow)
        strip.addEventListener('focusout', go)
        return () => {
          strip.removeEventListener('pointerenter', slow)
          strip.removeEventListener('pointerleave', go)
          strip.removeEventListener('focusin', slow)
          strip.removeEventListener('focusout', go)
        }
      })
    },
    { scope: root }
  )

  // Two copies of the list. The second one is aria-hidden so screen readers don't read every review twice.
  const copies = [0, 1]

  return (
    <section className="reviews band" id="reviews" ref={root}>
      <div className="section-head">
        <p className="kicker">Reviews</p>
        <h2>What our travellers say</h2>
      </div>

      <div className="marquee">
        <div className="marquee-strip">
          {copies.map((c) => (
            <ul className="review-list" key={c} aria-hidden={c === 1}>
              {REVIEWS.map((r, i) => (
                <li className="review" key={i}>
                  <p className="stars" aria-label="5 out of 5 stars">★★★★★</p>
                  <p className="review-text">{r.text}</p>
                  <p className="review-name">{r.name}<span>{r.trip}</span></p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <p className="example-note band-x">Placeholder reviews: to be replaced with real Google reviews from the client.</p>
    </section>
  )
}
