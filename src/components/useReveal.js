// A small custom hook for the inner pages: every element with the class "reveal"
// fades and slides in once, the first time it enters the screen (same feel as About on the home page).
//
// A "custom hook" is just a function whose name starts with "use" and that calls other hooks.
// Each page calls useReveal(root) once, instead of repeating the same animation code.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function useReveal(root, dependencies = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray('.reveal', root.current)
        gsap.set(items, { autoAlpha: 0, y: 30 })
        // batch: the elements that enter the screen together animate together, one after another.
        ScrollTrigger.batch(items, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }),
        })
      })
    },
    { scope: root, dependencies, revertOnUpdate: true } // revertOnUpdate: when we change page, start clean
  )
}
