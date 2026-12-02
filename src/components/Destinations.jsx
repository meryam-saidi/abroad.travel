// Popular destinations, as a row of cards.
//
// On desktop: a pinned HORIZONTAL scroll. The section sticks on screen and,
// as we scroll down, the row of cards slides to the left.
// On mobile (and with reduced motion): a normal row we swipe sideways, no pin.
//
// New concept: containerAnimation. Normally a ScrollTrigger watches an element moving
// UP the screen (vertical scroll). Here the cards move SIDEWAYS inside a tween,
// so we tell ScrollTrigger to watch that tween instead of the page scroll.

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ⚠️ EXAMPLE CONTENT: to check with the client (which countries and visa types they really handle).
const DESTINATIONS = [
  { code: 'CA', country: 'Canada', note: 'Top choice for students', visas: ['Study permit', 'Visitor visa', 'PR guidance'] },
  { code: 'UK', country: 'United Kingdom', note: 'One-year masters, big cities', visas: ['Student visa', 'Visitor visa'] },
  { code: 'AU', country: 'Australia', note: 'Study and settle', visas: ['Student visa', 'Tourist visa', 'PR guidance'] },
  { code: 'US', country: 'United States', note: 'Universities and family visits', visas: ['F-1 student', 'B-1/B-2 visitor'] },
  { code: 'EU', country: 'Schengen area', note: '29 countries, one visa', visas: ['Schengen tourist visa'] },
  { code: 'AE', country: 'United Arab Emirates', note: 'Short trips and holidays', visas: ['Tourist visa', 'Tour packages'] },
]

export default function Destinations() {
  const root = useRef(null)
  const pin = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
        // How far the row must travel so its last card ends at the right edge of the screen.
        // A function, so it's measured again when the window is resized.
        const distance = () => track.current.scrollWidth - window.innerWidth

        // ease: 'none' is important here: the row must move exactly as much as we scroll.
        // Any easing would make the cards speed up and slow down under our fingers.
        const slide = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin.current,
            start: 'bottom bottom',
            end: () => '+=' + distance(), // scroll down as many pixels as the row moves left: feels 1:1
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })

        // The progress bar fills up during the same scroll.
        gsap.fromTo(root.current.querySelector('.dest-progress span'), { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: pin.current, start: 'top top', end: () => '+=' + distance(), scrub: true },
        })

        // Parallax on each card's big letters, using containerAnimation:
        // 'left right' = when the card's left edge reaches the right edge of the screen,
        // 'right left' = until its right edge leaves on the left.
        // (left/right instead of top/bottom, because the movement is horizontal.)
        gsap.utils.toArray('.dest-card', root.current).forEach((card) => {
          gsap.fromTo(card.querySelector('.dest-code'), { xPercent: 25 }, {
            xPercent: -25, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
          })
        })
      })
    },
    { scope: root }
  )

  return (
    <section className="destinations" id="destinations" ref={root}>
      <div className="dest-pin" ref={pin}>
        <div className="section-head band-x">
          <p className="kicker">Popular destinations</p>
          <h2>Where our clients are flying</h2>
        </div>

        {/* On mobile this row scrolls sideways by itself (overflow-x in the CSS) */}
        <ul className="dest-track" ref={track}>
          {DESTINATIONS.map((d) => (
            <li className="dest-card" key={d.code}>
              <span className="dest-code" aria-hidden="true">{d.code}</span>
              <div className="dest-body">
                <h3>{d.country}</h3>
                <p>{d.note}</p>
                <ul className="chips">
                  {d.visas.map((v) => <li key={v}>{v}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className="dest-foot band-x">
          <div className="dest-progress" aria-hidden="true"><span /></div>
          <p className="example-note">Example destinations, to confirm with the client.</p>
        </div>
      </div>
    </section>
  )
}
