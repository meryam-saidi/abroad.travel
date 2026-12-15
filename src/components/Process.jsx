// "How it works": the 5 steps of a visa file, along a line that draws itself as we scroll.
//
// The trick to keep the line and the steps in sync:
// the line starts drawing when the top of the list reaches 70% of the screen,
// and finishes when the bottom of the list reaches 70%. So the tip of the line
// is ALWAYS at 70% of the screen height. Each step lights up when ITS top reaches 70%,
// which is exactly when the tip of the line reaches it. Same reference line, no math needed.

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STEPS = [
  { title: 'Free consultation', text: 'We listen to your plans and look at your profile together, in our office or on a call.' },
  { title: 'Document checklist', text: 'You get the exact list of documents for your visa and country, nothing more, nothing less.' },
  { title: 'Application', text: 'We fill in the forms, check every page and submit your file.' },
  { title: 'Appointment and biometrics', text: 'We book your slot and prepare you for the visit or the interview.' },
  { title: 'Decision', text: 'The embassy decides. We follow up with you until you have an answer, and plan the trip if you are ready.' },
]

// Props let other pages reuse this section with their own steps and titles.
// Without props (on the home page), it shows the default STEPS and titles above.
export default function Process({ steps = STEPS, kicker = 'How it works', title = 'Five steps, one advisor with you all along', id = 'process' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const list = q('.steps')[0]
      const mm = gsap.matchMedia()

      // Reduced motion: line fully drawn, every step lit.
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(q('.steps-line path'), { strokeDashoffset: 0 })
        q('.step').forEach((s) => s.classList.add('is-on'))
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // How we "draw" an SVG line:
        // the path has pathLength="1" (in the JSX), so its whole length counts as 1, whatever its real size.
        // stroke-dasharray: 1 → one dash as long as the whole path, followed by a gap as long.
        // stroke-dashoffset: 1 → that dash is pushed fully out: the line is invisible.
        // Tweening the offset from 1 to 0 slides the dash back in: the line draws itself.
        gsap.fromTo(q('.steps-line path'), { strokeDashoffset: 1 }, {
          strokeDashoffset: 0,
          ease: 'none', // the tip must follow the scroll exactly (see the trick at the top)
          scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 70%', scrub: true },
        })

        q('.step').forEach((step) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 70%',
            // toggleClass adds the class when we pass `start`, and removes it when we scroll back above.
            // The CSS does the rest (colors, dot glow, slide in).
            toggleClass: 'is-on',
          })
        })
      })
    },
    { scope: root }
  )

  return (
    <section className="process band" id={id} ref={root}>
      <div className="section-head">
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>

      <div className="steps-wrap">
        {/* preserveAspectRatio="none" stretches the drawing to the list's height, whatever it is.
            vector-effect="non-scaling-stroke" keeps the line the same thickness despite that stretch. */}
        <svg className="steps-line" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c2379a" />
              <stop offset="1" stopColor="#f0b82d" />
            </linearGradient>
          </defs>
          <path className="track" d="M50 0 C 90 125, 10 250, 50 375 S 90 625, 50 750 S 10 900, 50 1000" />
          <path
            d="M50 0 C 90 125, 10 250, 50 375 S 90 625, 50 750 S 10 900, 50 1000"
            pathLength="1" strokeDasharray="1" strokeDashoffset="1"
            stroke="url(#stepsGrad)" vectorEffect="non-scaling-stroke"
          />
        </svg>

        <ol className="steps">
          {steps.map((s, i) => (
            <li className="step" key={s.title}>
              <span className="step-dot" aria-hidden="true">{i + 1}</span>
              <div className="step-body">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
