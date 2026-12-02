// The floating WhatsApp button, bottom right.
// It stays hidden during the globe story (so it doesn't cover the animation)
// and pops in once we've scrolled past it.

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { whatsappLink } from '../data/contact'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function WhatsAppFloat() {
  const btn = useRef(null)

  useGSAP(() => {
    const show = gsap.to(btn.current, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', paused: true })

    ScrollTrigger.create({
      // #journey wraps the pinned globe story, so its bottom = the end of the story.
      // 'bottom 80%' = when the end of the story is at 80% of the screen height.
      trigger: '#journey',
      start: 'bottom 80%',
      onEnter: () => show.play(),
      onLeaveBack: () => show.reverse(), // scrolling back up into the story hides it again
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
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 9.5c.3 2.6 2.4 4.9 5 5.5l1.3-1.3-1.8-1-1 .6c-.9-.4-1.6-1.1-2-2l.6-1-1-1.8z" fill="currentColor" />
      </svg>
    </a>
  )
}
