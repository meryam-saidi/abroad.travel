// The "About us" section: a short story, key figures, authorizations and an office photo.
//
// Animation-wise this is the opposite of the globe story:
// the globe follows the scroll (scrub), here each animation just PLAYS ONCE
// when the section comes into view, at its own speed, no matter how fast we scroll.

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
// WebP version of the photo: 840px wide (enough for the size it's shown at, even on sharp screens) and ~3× lighter
// than the original JPEG, which we keep in assets/ as the source in case we need to export it again.
import teamPhoto from '../assets/sanju.webp'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ⚠️ EXAMPLE CONTENT: everything below is made up, to be replaced with the client's real info.
// Never publish invented numbers or authorizations: clients check, and in this business trust is everything.
const STORY = {
  title: 'Helping India travel the world since 2014',
  text: [
    'Abroad Travel started as a small visa desk in India. Today we help students, families and travellers with everything they need to go abroad: visas, tickets, tours, currency and passports.',
    'We keep it simple: one advisor follows your file from the first meeting to the day you fly, and we tell you honestly what your options are.',
  ],
}

// `value` is the number we count up to, `suffix` is added after it (like "+").
const STATS = [
  { value: 12, suffix: '+', label: 'years of experience' },
  { value: 8500, suffix: '+', label: 'visa files handled' },
  { value: 40, suffix: '+', label: 'countries covered' },
  { value: 15000, suffix: '+', label: 'happy travellers' },
]

const BADGES = [
  'RBI-authorised money changer',
  'IATA-accredited travel agent',
  'Registered with the Govt. of India',
]

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Reduced motion: no animation at all, we just write the final numbers.
      mm.add('(prefers-reduced-motion: reduce)', () => {
        q('.stat-num').forEach((el, i) => { el.textContent = format(STATS[i].value) })
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // One timeline for the whole section, triggered once.
        //
        // start: 'top 75%' = when the TOP of the section reaches 75% of the screen height
        //   (so a bit before it's fully in view, the animation is already going).
        //
        // toggleActions tells ScrollTrigger what to do at 4 moments, in this order:
        //   onEnter  onLeave  onEnterBack  onLeaveBack
        //   'play'   'none'   'none'       'none'
        // = play when we scroll into the section, then never touch it again.
        // (With 'play none none reverse', it would rewind when we scroll back above it.)
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none none' },
        })

        tl.from(q('.about-text > *'), { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.12 })
          // The photo frame reveals from the bottom: inset(100% 0 0 0) cuts 100% from the top,
          // so nothing shows; going to inset(0) shows it all.
          .from(q('.about-photo'), { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'power3.inOut' }, '<0.2')
          .from(q('.stat'), { y: 30, autoAlpha: 0, duration: 0.6, stagger: 0.1 }, '-=0.6')
          .from(q('.badge'), { scale: 0.8, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, '-=0.3')

        // The counters. GSAP can't tween the text "8,500+" directly,
        // so we tween a plain number in an object and write it into the element on every update.
        q('.stat-num').forEach((el, i) => {
          const counter = { n: 0 }
          tl.to(counter, {
            n: STATS[i].value,
            duration: 1.8,
            ease: 'power2.out', // fast at first, slowing down at the end, like a real counter
            onUpdate: () => { el.textContent = format(Math.round(counter.n)) },
          }, i === 0 ? '<' : '<0.1') // all counters start (almost) together with the stats
        })
      })
    },
    { scope: root }
  )

  return (
    <section className="about band" id="about" ref={root}>
      <div className="about-grid">
        <div className="about-text">
          <p className="kicker">About us</p>
          <h2>{STORY.title}</h2>
          {STORY.text.map((p, i) => <p key={i}>{p}</p>)}
        </div>

        {/* Placeholder frame until we get a real photo of the office or the team */}
        <figure className="about-photo">
            <img src={teamPhoto} alt="The Abroad Travel team in our office in India" loading="lazy" />
        </figure>
      </div>

      <ul className="stats">
        {STATS.map((s) => (
          <li className="stat" key={s.label}>
            {/* We start at 0 in the HTML; the animation counts up to the real value. */}
            <span className="stat-num">0</span>{s.suffix}
            <span className="stat-label">{s.label}</span>
          </li>
        ))}
      </ul>

      <ul className="badges">
        {BADGES.map((b) => (
          <li className="badge" key={b}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {b}
          </li>
        ))}
      </ul>

      <p className="example-note">Example content: story, figures and authorizations to be replaced with Sanju's real information.</p>
    </section>
  )
}

// 8500 → "8,500". 'en-IN' would give the Indian grouping (1,00,000), which we can switch to if the client prefers.
function format(n) {
  return n.toLocaleString('en-US')
}
