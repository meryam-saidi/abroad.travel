// The home page scroll story: the globe, the service texts ("stops"), and the GSAP timeline
// that ties everything to the scroll.
//
// How the whole thing works, in short:
//   1. We build ONE GSAP timeline with every step of the story in order
//      (intro → 7 services → outro).
//   2. ScrollTrigger plugs that timeline into the scrollbar: instead of playing
//      over time, the timeline moves forward and backward as we scroll.
//   3. While that happens, the section is "pinned" (stuck on screen), so the user
//      keeps scrolling but the page doesn't move: only the animation does.
//
// The globe drawing itself is in ../globe/createGlobe.js.
// The texts and destinations are in ../data/services.js.

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { geoInterpolate, geoDistance } from 'd3-geo'
import { createGlobe } from '../globe/createGlobe'
import { ORIGIN, CATEGORIES as SERVICES } from '../data/services'
// (CATEGORIES is imported under the name SERVICES: in this file, one "service" = one category = one stop.)

// GSAP plugins must be registered once before use.
gsap.registerPlugin(ScrollTrigger, useGSAP)

// Longitudes go from -180 to 180. Going from 170 to -170 is a small 20° move,
// but GSAP only sees numbers: it would tween 170 → -170 the long way (340°)
// and spin the globe almost a full turn.
// So we shift the target by ±360 until it's less than 180° away from where we are.
// -170 becomes 190, and the globe takes the short way.
const unwrap = (lon, prev) => {
  while (lon - prev > 180) lon -= 360
  while (lon - prev < -180) lon += 360
  return lon
}

// Clicking a stop's title: we don't scroll here. We send a custom event, and the Services
// section (which owns the cards) scrolls to the right card and highlights it.
// Same idea as the "Enquire" buttons talking to the contact form.
const goToService = (e, id) => {
  e.preventDefault()
  window.dispatchEvent(new CustomEvent('show-service', { detail: { id } }))
}

export default function GlobeStory() {
  // useRef gives us direct access to the real DOM elements (like getElementById, the React way).
  const root = useRef(null)   // the whole section
  const stage = useRef(null)  // the full-screen part that gets pinned
  const canvas = useRef(null) // where the globe is drawn

  // useGSAP is like useEffect, made for GSAP: when the component unmounts
  // (or React re-runs it in dev mode), it automatically kills every animation
  // and ScrollTrigger created inside. Without it, we'd get duplicated pins
  // and strange scroll bugs.
  // { scope: root } = GSAP selectors inside only search within our section.
  useGSAP(
    () => {
      // matchMedia lets us build different animations depending on the screen,
      // like CSS media queries but for JS. When the conditions change
      // (window resized, phone rotated), GSAP undoes the old setup and runs the function again.
      const mm = gsap.matchMedia()

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          // Some people turn off animations in their system settings
          // (motion sickness, for example). We respect that.
          reduce: '(prefers-reduced-motion: reduce)',
          mobile: '(max-width: 760px)',
        },
        (context) => {
          const { reduce, mobile } = context.conditions
          const globe = createGlobe(canvas.current, { origin: ORIGIN.coords, mobile })
          const { state } = globe
          globe.resize()

          // One render loop for the whole globe. gsap.ticker calls our function
          // on every frame (~60 times per second), in sync with GSAP's own updates.
          // So GSAP changes the values in `state`, then the globe redraws from them right after.
          // performance.now() is the current time in ms; the pulsing rings use it.
          const tick = () => globe.render(performance.now())
          gsap.ticker.add(tick)
          const onResize = () => globe.resize()
          window.addEventListener('resize', onResize)

          // We create every flight object up front (p = 0: nothing drawn yet),
          // and keep them grouped by service so each step can animate its own flights.
          // Result: [[Bali arc], [Toronto arc], ..., [5 air-ticket arcs], ..., []]
          const arcsByService = SERVICES.map((s) => {
            if (s.home) return [] // passport: no flight
            const targets = s.fan || [s.dest.coords]
            return targets.map((to) => {
              const arc = { to, p: 0, o: 1, plane: true }
              state.arcs.push(arc) // also added to `state`, so render() draws it
              return arc
            })
          })

          // q('.stop') = querySelectorAll, but only inside our section (thanks to `scope`).
          const q = gsap.utils.selector(root)
          const stops = q('.stop')
          const steps = q('.rail li')

          // Reduced motion: no pin, no scroll animation. We show every flight already drawn
          // and every stop at once (the CSS for .is-static lays them out as a grid).
          if (reduce) {
            root.current.classList.add('is-static')
            state.arcs.forEach((a) => { a.p = 1; a.o = 0.7; a.plane = false })
            state.offsetX = 0
            // What we return here is the cleanup: matchMedia runs it when the conditions change.
            return () => {
              gsap.ticker.remove(tick)
              window.removeEventListener('resize', onResize)
              root.current?.classList.remove('is-static')
            }
          }

          // On desktop the globe slides 20% to the right to leave room for the texts.
          // On mobile it stays centered (texts go under it).
          const side = mobile ? 0 : 0.2

          // ============================================================
          // THE TIMELINE + SCROLLTRIGGER
          // ============================================================
          // A timeline is a list of tweens placed one after another (or overlapping).
          // `defaults` applies to every tween in it, unless a tween says otherwise.
          // power2.inOut = starts slow, speeds up, slows down at the end (feels natural).
          const tl = gsap.timeline({
            defaults: { ease: 'power2.inOut' },
            scrollTrigger: {
              trigger: stage.current,
              // "when the top of the stage reaches the top of the screen" → start.
              start: 'top top',
              // The end decides how long we scroll for the whole story:
              // 9 screen heights (7 services + intro + outro).
              // More = slower animation per scroll, less = faster.
              // It's a function so it's recalculated when the window is resized.
              end: () => '+=' + window.innerHeight * (SERVICES.length + 2),
              // Pin: the stage stays fixed on screen from start to end.
              // ScrollTrigger adds the extra scroll space below it automatically.
              pin: true,
              // scrub ties the timeline to the scrollbar. With `true` it follows instantly;
              // with a number it takes that many seconds to "catch up", which smooths
              // out jumpy mouse wheels. 1 second feels soft without lagging.
              scrub: 1,
              // Snap: when the user stops scrolling, we gently glide to the nearest
              // point where a stop is fully readable, instead of stopping halfway
              // through a transition.
              // snapTo receives the current progress (0 → 1) and returns where to go.
              // We list our stop points as progress values: the start, each "s0..s6" label, the end.
              snap: {
                snapTo: (v) => {
                  const pts = [0, ...SERVICES.map((_, i) => tl.labels['s' + i]), tl.duration()].map((t) => t / tl.duration())
                  return gsap.utils.snap(pts, v) // gives back the closest value in the list
                },
                duration: { min: 0.2, max: 0.8 }, // how long the glide takes, depending on the distance
                delay: 0.15, // wait a bit after the scroll stops before snapping
              },
              // Recalculate `end` and the start values on resize.
              invalidateOnRefresh: true,
              // Runs on every scroll update. We use it to highlight the current step in the left rail.
              // We toggle classes directly instead of using React state: this runs dozens of times
              // per second, and re-rendering React that often would be wasteful.
              onUpdate: () => {
                const t = tl.time() // where we are in the timeline, in timeline seconds
                let active = -1
                SERVICES.forEach((s, i) => { if (t >= tl.labels['s' + i] - 0.8) active = i })
                if (t >= tl.labels.end - 0.5) active = -1
                steps.forEach((el, i) => el.classList.toggle('on', i === active))
              },
            },
          })

          // A word on durations: with scrub, "seconds" are not real seconds anymore.
          // They only set proportions: a 1.2s tween takes twice as much scroll as a 0.6s one.
          //
          // And on the position parameter (the last argument of .to()):
          //   '<'           = start at the same time as the previous tween
          //   '<0.3'        = 0.3s after the previous tween started
          //   'step2'       = at the label "step2"
          //   'step2+=0.4'  = 0.4s after that label
          //   (nothing)     = right after everything that's already in the timeline

          // ---- Intro: the title fades out, the globe slides right, the rail appears
          tl.addLabel('intro')
            .to(q('.intro'), { autoAlpha: 0, y: -60, duration: 0.6 }) // autoAlpha = opacity + visibility:hidden at 0 (so it can't be clicked)
            .to(state, { offsetX: side, zoom: mobile ? 1 : 1.1, homePulse: 0.4, duration: 0.8 }, '<') // yes, GSAP can tween any plain object, not just DOM elements
            .to(q('.rail'), { autoAlpha: 1, duration: 0.4 }, '<0.3')

          // ---- One stop per service
          let prevLon = state.lon
          SERVICES.forEach((s, i) => {
            const at = 'step' + i
            tl.addLabel(at) // everything for this service is positioned relative to this label

            // Where the camera looks for this step:
            // - passport (home): zoom right on the office
            // - several flights (visas, travel): zoom out a bit so they all fit
            // - otherwise: the halfway point of the flight, so the whole route is in view
            let view, zoom
            if (s.home) {
              view = ORIGIN.coords; zoom = 1.9
            } else if (s.fan) {
              // Several flights: we look for the point of the globe that is as close as possible
              // to ALL the places (India + every destination), so they all fit in the view.
              // We simply try every point of a 5° grid and keep the one whose farthest place is the nearest.
              // ~2,600 tries of a few distances each: instant, and it only runs once when the page loads.
              const places = [ORIGIN.coords, ...s.fan]
              let best = null, bestDist = Infinity
              for (let lat = -60; lat <= 80; lat += 5) {
                for (let lon = -180; lon < 180; lon += 5) {
                  const far = Math.max(...places.map((pl) => geoDistance([lon, lat], pl)))
                  if (far < bestDist) { bestDist = far; best = [lon, lat] }
                }
              }
              view = best
              // The farther the farthest place, the more we zoom out (1.2 radians ≈ 70°).
              zoom = bestDist > 1.2 ? 0.85 : 0.95
            } else {
              view = geoInterpolate(ORIGIN.coords, s.dest.coords)(0.5); zoom = 1.1
            }
            const lon = unwrap(view[0], prevLon) // short way around (see unwrap at the top)
            prevLon = lon
            tl.to(state, { lon, lat: view[1], zoom, homePulse: s.home ? 1.6 : 0.4, duration: 1.2 }, at)

            // Earlier flights fade into the background (almost gone for the passport zoom).
            const older = arcsByService.slice(0, i).flat()
            if (older.length) tl.to(older, { o: s.home ? 0.08 : 0.22, duration: 0.6 }, at)

            // The new flight draws itself, with the plane at its tip.
            // stagger: when there are several flights (air tickets), each starts 0.15s after the previous one.
            const arcs = arcsByService[i]
            if (arcs.length) {
              tl.to(arcs, { p: 1, duration: 1.4, ease: 'power1.inOut', stagger: 0.15 }, at + '+=0.4')
            }

            // Stops: the previous one leaves upward while the new one comes in from below.
            // fromTo instead of to: we set the start values ourselves, so scrolling back up
            // always returns to the exact same state.
            if (i > 0) tl.to(stops[i - 1], { autoAlpha: 0, y: -40, duration: 0.5 }, at)
            tl.fromTo(stops[i], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.6 }, at + '+=0.5')

            // '>' = at the end of the last tween. This label marks "the stop is fully visible":
            // it's one of the points the snap stops at.
            tl.addLabel('s' + i, '>')
            // An empty tween is just a pause: some scroll where nothing moves, so there's time to read.
            tl.to({}, { duration: 0.6 })
          })

          // ---- Outro: zoom out on all the flights, then the call to action
          const all = state.arcs
          tl.addLabel('outro')
            .to(stops[stops.length - 1], { autoAlpha: 0, y: -40, duration: 0.5 }, 'outro')
            .to(q('.rail'), { autoAlpha: 0, duration: 0.4 }, 'outro')
            .to(state, { lon: ORIGIN.coords[0] - 20, lat: 20, zoom: mobile ? 0.9 : 0.85, offsetX: 0, homePulse: 1, duration: 1.4 }, 'outro')
            .to(all, { o: 0.75, duration: 0.8 }, 'outro+=0.4')
            .fromTo(q('.outro'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 'outro+=0.9')
            .addLabel('end')

          // Cleanup when the matchMedia conditions change or the component unmounts.
          // GSAP kills the timeline and ScrollTrigger itself; we only clean what we added by hand.
          return () => {
            gsap.ticker.remove(tick)
            window.removeEventListener('resize', onResize)
          }
        }
      )
    },
    { scope: root }
  )

  // All the stops and texts are in the HTML from the start, hidden by the CSS
  // (opacity 0 / visibility hidden). The timeline only shows and hides them.
  return (
    <section className="story" ref={root} aria-label="Our services around the world">
      <div className="stage" ref={stage}>
        {/* aria-hidden: the globe is decoration, screen readers read the stops instead */}
        <canvas ref={canvas} className="globe" aria-hidden="true" />

        <div className="intro">
          <p className="kicker">From {ORIGIN.name} to the world</p>
          <h1>Visas, tours and tickets, handled under one roof.</h1>
          <p className="lede">Scroll to follow the journey.</p>
          <span className="hint" aria-hidden="true" />
        </div>

        {/* Left rail: the list of steps, the current one is highlighted in onUpdate */}
        <ol className="rail" aria-hidden="true">
          {SERVICES.map((s) => <li key={s.id}>{s.title}</li>)}
        </ol>

        {/* One floating text per service ("stop"), all stacked in the same spot.
            The title is a link to the matching card in the Services section, for people
            who spotted what they need and don't want to scroll through the whole story. */}
        <div className="stops">
          {SERVICES.map((s) => (
            <article className="stop" key={s.id}>
              <p className="where">
                {s.where}
              </p>
              <h2>
                <a className="stop-link" href={'#service-' + s.id} onClick={(e) => goToService(e, s.id)}>
                  {s.title}
                </a>
              </h2>
              <p>{s.text}</p>
            </article>
          ))}
        </div>

        <div className="outro">
          <h2>Where to next?</h2>
          <p>Tell us your plans and we will walk you through the options.</p>
          <a className="btn" href="#contact">Talk to an advisor</a>
        </div>
      </div>
    </section>
  )
}
