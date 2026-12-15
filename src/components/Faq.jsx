// FAQ as an accordion: click a question, its answer slides open; only one is open at a time.
//
// The classic trap: CSS can't animate height to "auto" (only to fixed values like 200px),
// and we don't know each answer's height in advance (it depends on the text and the screen).
// GSAP can: it measures the real height for us, animates to it, then sets it back to "auto"
// so the answer still adapts if the window is resized.

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

// ⚠️ EXAMPLE answers: general and careful on purpose (no promised timelines or results).
// To check with the client before publishing.
const FAQ = [
  {
    q: 'How long does a visa take?',
    a: 'It depends on the country, the visa type and the season. The embassy sets the timeline, not us. At the consultation we give you the current typical range for your case.',
  },
  {
    q: 'Can you guarantee my visa?',
    a: 'No one can: only the embassy decides. What we do is make sure your file is complete, consistent and submitted on time, which avoids most avoidable refusals.',
  },
  {
    q: 'What documents do I need?',
    a: 'Usually a valid passport, photos, bank statements and proof of the purpose of your trip, but every visa is different. You get a personal checklist after the first meeting.',
  },
  {
    q: 'How much do your services cost?',
    a: 'Our fee depends on the service and is told to you upfront, separately from the embassy fees. The first consultation is free.',
  },
  {
    q: 'My visa was refused before. Can you still help?',
    a: 'Yes. We look at the refusal letter with you, see what can be improved, and tell you honestly whether reapplying makes sense now.',
  },
  {
    q: 'Do I have to come to your office?',
    a: 'Not always. Many steps can be done on WhatsApp or by phone. Some embassies require you to attend in person for biometrics or an interview.',
  },
]

// Props let other pages reuse the accordion with their own questions.
// Without props (on the home page), it shows the default FAQ above.
export default function Faq({ items = FAQ, kicker = 'FAQ', title = 'Questions we hear every day', id = 'faq' }) {
  const root = useRef(null)
  const [openIndex, setOpenIndex] = useState(-1) // -1 = all closed

  // contextSafe wraps our click handler so the animations it creates are recorded by useGSAP,
  // and cleaned up with the rest when the component unmounts.
  // (Animations created inside useGSAP() are tracked automatically; ones created later, in events, need this.)
  const { contextSafe } = useGSAP({ scope: root })

  const toggle = contextSafe((i) => {
    const panels = root.current.querySelectorAll('.faq-panel')
    const next = openIndex === i ? -1 : i // clicking the open one closes it

    panels.forEach((panel, k) => {
      if (k === next) {
        // height: 'auto' → GSAP measures the real height and animates to it.
        gsap.to(panel, { height: 'auto', duration: 0.45, ease: 'power2.out' })
      } else if (k === openIndex) {
        gsap.to(panel, { height: 0, duration: 0.35, ease: 'power2.inOut' })
      }
    })
    setOpenIndex(next)
  })

  return (
    <section className="faq band" id={id} ref={root}>
      <div className="section-head">
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>

      <div className="faq-list">
        {items.map((item, i) => {
          const open = openIndex === i
          return (
            <div className={'faq-item' + (open ? ' is-open' : '')} key={item.q}>
              {/* A real <button>: works with the keyboard (Enter/Space) and screen readers out of the box.
                  aria-expanded tells them if the answer is open. */}
              <button
                type="button"
                className="faq-q"
                aria-expanded={open}
                aria-controls={`faq-a-${i}`}
                id={`faq-q-${i}`}
                onClick={() => toggle(i)}
              >
                {item.q}
                <span className="faq-icon" aria-hidden="true" />
              </button>
              {/* The panel starts at height 0 with overflow hidden (CSS); GSAP opens it. */}
              <div className="faq-panel" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <p>{item.a}</p>
              </div>
            </div>
          )
        })}
      </div>
      <p className="example-note">Example answers, to check with Sanju.</p>
    </section>
  )
}
