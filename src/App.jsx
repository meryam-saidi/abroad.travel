// The layout shared by every page: menu on top, the page in the middle, footer at the bottom.
// <Outlet /> is where React Router puts the current page (Home, a service page...).
//
// It also handles two things that change when we go from one page to another:
//   1. where we land: at the top of the new page, or on a section if the address has a #hash
//      (e.g. "/#contact" from a service page);
//   2. a simple fade-in of the new page.
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Menu from './components/Menu'
import Footer from './components/Footer'
import WhatsAppFloat from './components/WhatsAppFloat'
import Loader from './components/Loader'
import { TransitionProvider } from './components/PageTransition'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function App() {
  const { pathname, hash } = useLocation()
  const main = useRef(null)

  // ---- 1. Where we land
  // We wait one frame (requestAnimationFrame) so the new page is on screen and its pins exist,
  // then refresh ScrollTrigger (it measures everything again) before scrolling.
  // No smooth scroll here: when we arrive on a page, we just want to be there.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      const el = hash && document.getElementById(hash.slice(1)) // hash.slice(1) removes the "#"
      if (el) el.scrollIntoView()
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, hash])

  // ---- 2. Fade-in on page change
  // dependencies: [pathname] = run again every time the page (not the hash) changes.
  useGSAP(
    () => {
      gsap.fromTo(main.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power1.out' })
    },
    { dependencies: [pathname] }
  )

  return (
    // TransitionProvider wraps everything, so every link inside can use the board transition.
    <TransitionProvider>
      <Menu />
      <main id="top" ref={main}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
      <Loader />
    </TransitionProvider>
  )
}
