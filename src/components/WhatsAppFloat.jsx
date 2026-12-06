// The WhatsApp button.
// - Desktop: hidden (the CSS hides it). There, the "Contact us" button and the menu pill are enough.
// - Mobile: a round button fixed at the top right of the screen, visible all the time
//   (it replaces the old WhatsApp icon of the top bar).

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { whatsappLink } from '../data/contact'

gsap.registerPlugin(useGSAP)

export default function WhatsAppFloat() {
  const btn = useRef(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    // Only on mobile: a small pop-in when the page loads.
    // On desktop we do nothing, the button stays hidden.
    mm.add('(max-width: 760px)', () => {
      gsap.to(btn.current, { autoAlpha: 1, scale: 1, duration: 0.4, delay: 0.6, ease: 'back.out(2)' })
    })
  })

  return (
    <a
      ref={btn}
      className="wa-float"
      href={whatsappLink('Hello Abroad Travel, I have a question.')}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 9.5c.3 2.6 2.4 4.9 5 5.5l1.3-1.3-1.8-1-1 .6c-.9-.4-1.6-1.1-2-2l.6-1-1-1.8z" fill="currentColor" />
      </svg>
    </a>
  )
}
