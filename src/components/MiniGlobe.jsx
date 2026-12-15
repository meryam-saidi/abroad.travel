// A small version of the home page globe, for the hero of the inner pages.
// It reuses createGlobe (same drawing code), but with no ScrollTrigger:
// when the page opens, the flights draw themselves once, then the globe turns slowly forever.
//
// Props (one of the three, like in data/services.js):
// - fan:  several destinations, [[lon, lat], ...]
// - dest: one destination, [lon, lat]
// - home: true = no flight, the pulse on India gets bigger (passport page)

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { geoDistance } from 'd3-geo'
import { createGlobe } from '../globe/createGlobe'
import { ORIGIN } from '../data/services'

gsap.registerPlugin(useGSAP)

// The point of the globe closest to ALL the places, so they all fit in the view.
// Same idea as the multi-flight stops of GlobeStory: we try every point of a 5° grid.
function centerOn(places) {
  let best = places[0], bestDist = Infinity
  for (let lat = -60; lat <= 80; lat += 5) {
    for (let lon = -180; lon < 180; lon += 5) {
      const far = Math.max(...places.map((p) => geoDistance([lon, lat], p)))
      if (far < bestDist) { bestDist = far; best = [lon, lat] }
    }
  }
  return best
}

export default function MiniGlobe({ fan, dest, home = false }) {
  const canvas = useRef(null)

  useGSAP(
    () => {
      const targets = home ? [] : fan || [dest]
      // mobile: true = fewer land dots. The mini globe is small, so it looks the same and draws faster.
      const globe = createGlobe(canvas.current, { origin: ORIGIN.coords, mobile: true })
      const { state } = globe

      const [lon, lat] = centerOn([ORIGIN.coords, ...targets])
      state.lon = lon
      state.lat = lat
      // 0.95: the globe's violet halo goes up to 1.35× its radius; at this zoom it still fits
      // inside the square canvas, so we never see the halo cut by the canvas edges.
      state.zoom = 0.95
      state.homePulse = home ? 1.6 : 0.6
      const arcs = targets.map((to) => ({ to, p: 0, o: 1, plane: true }))
      state.arcs.push(...arcs)

      // The canvas follows the size of its box. A ResizeObserver tells us when the box changes
      // (window resized, phone rotated), not only when the whole window does.
      const ro = new ResizeObserver(() => globe.resize())
      ro.observe(canvas.current)
      globe.resize()

      const tick = () => globe.render(performance.now())
      gsap.ticker.add(tick)

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) {
        arcs.forEach((a) => { a.p = 1; a.plane = false })
      } else {
        gsap.timeline({ delay: 0.3 })
          .from(state, { zoom: 0.75, duration: 1.2, ease: 'power2.out' })
          .to(arcs, { p: 1, duration: 1.6, ease: 'power1.inOut', stagger: 0.2 }, '<0.2')
          // Then the slow, endless turn. '+=360' = one full turn more, repeat: -1 = forever.
          // 160 seconds per turn: slow enough to read the page without being distracted.
          .to(state, { lon: '+=360', duration: 160, ease: 'none', repeat: -1 })
      }

      return () => {
        gsap.ticker.remove(tick)
        ro.disconnect()
      }
    },
    // We compare the props as text: a page may build a new `fan` array on every render,
    // and comparing arrays directly would restart the globe each time even if the places didn't change.
    { dependencies: [JSON.stringify({ fan, dest, home })] }
  )

  return <canvas ref={canvas} className="mini-globe" aria-hidden="true" />
}
