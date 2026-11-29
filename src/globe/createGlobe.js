// This file only knows how to DRAW the globe on a <canvas>.
// It doesn't know anything about scrolling or GSAP.
//
// The idea: we keep all the "moving" values (rotation, zoom, flight progress...)
// in one `state` object. GlobeStory.jsx animates those numbers with GSAP,
// and on every frame we call render(), which redraws everything from `state`.
// Drawing and animating stay separate, so each part stays simple.
//
// We use d3-geo for the geography math: it turns [lon, lat] into x/y pixels
// on a sphere, and gives us helpers for distances and great-circle routes.

import { geoOrthographic, geoEquirectangular, geoPath, geoInterpolate, geoDistance, geoGraticule10 } from 'd3-geo'
import { feature } from 'topojson-client'
import land110 from 'world-atlas/land-110m.json'

// Colors taken from the logo: blue planet, violet ring, magenta → gold swoosh.
const COLORS = {
  sphereTop: '#2b54b8',
  sphereBottom: '#0f1d86',
  glow: 'rgba(94, 81, 246, 0.55)',
  dot: 'rgba(214, 224, 255, 0.85)',
  arcFrom: '#c2379a',
  arcTo: '#f0b82d',
  pin: '#f0b82d',
}

// A small plane seen from above, drawn as an SVG path, nose pointing right (+x).
// Path2D lets canvas reuse an SVG path string, so we don't need an image file.
// Pointing right matters: later we rotate it with atan2, which measures angles from the +x axis.
const PLANE = new Path2D(
  'M10 0 L3 -1.2 L-1 -8 L-3 -8 L-0.5 -1.2 L-6 -1 L-8 -4 L-9.5 -4 L-8.5 0 L-9.5 4 L-8 4 L-6 1 L-0.5 1.2 L-3 8 L-1 8 L3 1.2 Z'
)

// Builds the list of dots that make up the continents.
//
// The obvious way would be to ask d3 "is this point on land?" for every point
// of a grid (geoContains). It works but it's slow: thousands of points, each
// tested against the whole world shape.
//
// The trick we use instead:
//   1. we draw the world once, flat (equirectangular = lon → x, lat → y),
//      in black on a hidden canvas that is never added to the page;
//   2. for each grid point we just read the pixel at that spot:
//      opaque pixel = land, transparent pixel = sea.
// Reading a pixel is almost free, so this runs in a few milliseconds.
//
// `step` = space between dots in degrees. Bigger step = fewer dots (we use that on mobile).
function buildLandDots(step) {
  // world-atlas ships the map in TopoJSON (a compressed format).
  // feature() converts it into normal GeoJSON that d3 can draw.
  const land = feature(land110, land110.objects.land)

  const w = 720, h = 360
  const off = document.createElement('canvas')
  off.width = w; off.height = h
  const ctx = off.getContext('2d')
  const proj = geoEquirectangular().fitSize([w, h], { type: 'Sphere' })
  ctx.fillStyle = '#000'
  ctx.beginPath(); geoPath(proj, ctx)(land); ctx.fill()

  // getImageData gives one long array: [r, g, b, a, r, g, b, a, ...] for every pixel.
  // So the alpha of pixel (x, y) is at index (y * width + x) * 4 + 3.
  const data = ctx.getImageData(0, 0, w, h).data
  const dots = []
  for (let lat = -80; lat <= 80; lat += step) {
    // Meridians get closer together near the poles. If we kept the same lon step,
    // dots would pile up up there. So we widen the step as we go north/south
    // (dividing by cos(lat)), which keeps the spacing even on the globe.
    const lonStep = step / Math.max(Math.cos((lat * Math.PI) / 180), 0.2)
    for (let lon = -180; lon < 180; lon += lonStep) {
      const [x, y] = proj([lon, lat])
      if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) dots.push([lon, lat])
    }
  }
  return dots
}

// Sets up the globe on a canvas and returns:
// - state:  the numbers GSAP will animate
// - resize: to call when the window size changes
// - render: redraws one frame from `state`
export function createGlobe(canvas, { origin, mobile }) {
  const ctx = canvas.getContext('2d')
  const dots = buildLandDots(mobile ? 2.6 : 1.8)
  const graticule = geoGraticule10() // the faint lat/lon grid lines

  // Orthographic = the world as seen from space: a real sphere, only one side visible.
  // clipAngle(90) hides everything more than 90° away from the center (the back side).
  const projection = geoOrthographic().clipAngle(90)
  // geoPath draws GeoJSON shapes straight onto our canvas context.
  const path = geoPath(projection, ctx)

  // Everything that moves. GSAP changes these values, render() reads them.
  const state = {
    lon: origin[0], lat: origin[1], // the point of the globe facing us
    zoom: 1,
    offsetX: 0, // slides the globe sideways, as a fraction of the width (0.2 = 20% to the right)
    arcs: [],   // one object per flight: { to: [lon, lat], p: 0..1 how much is drawn, o: 0..1 opacity, plane: show the plane? }
    homePulse: 1, // size of the pulsing ring around Haryana
  }

  let W = 0, H = 0, R = 0, dpr = 1

  // Canvas has two sizes: its CSS size (how big it looks on the page)
  // and its pixel size (how many pixels it really has).
  // On sharp screens (devicePixelRatio 2 or 3) we give it more real pixels,
  // otherwise it looks blurry. We cap it at 2: above that the extra pixels
  // cost a lot of performance and you can't see the difference.
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = canvas.clientWidth; H = canvas.clientHeight
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
  }

  // Returns the point at position t (0 = start, 1 = end) of a flight path,
  // lifted above the surface so it looks like a real flight going up and down.
  //
  // How the lift works: we take the point on the surface, then push it away
  // from the globe's center by a factor k. sin(π·t) is 0 at both ends and 1
  // in the middle, so the path takes off, peaks halfway, and lands.
  function arcPoint(interp, t, lift) {
    const ll = interp(t)
    const [x, y] = projection(ll)
    const [cx, cy] = projection.translate()
    const k = 1 + lift * Math.sin(Math.PI * t)
    return { x: cx + (x - cx) * k, y: cy + (y - cy) * k, ll, k }
  }

  // Is this point on the side of the globe facing us?
  // geoDistance gives the angle (in radians) between the point and the center of the view:
  // under π/2 (90°) it's on our side. A lifted point (k > 1) floats above the surface,
  // so it stays visible a bit beyond the horizon. That's the small extra margin.
  function visible(ll, k = 1) {
    const center = [state.lon, state.lat]
    return geoDistance(ll, center) < Math.PI / 2 + (k - 1) * 0.9
  }

  // Draws one flight: the curved line, the destination pin, and the plane.
  function drawArc(arc, time) {
    if (arc.o <= 0.01 || arc.p <= 0) return // invisible or not started: skip it
    const from = origin
    // geoInterpolate gives us the great-circle route: the shortest path on a sphere,
    // the one real planes follow. interp(0.5) = the halfway point, etc.
    const interp = geoInterpolate(from, arc.to)
    // Longer flights get a higher curve (capped so it doesn't fly off the screen).
    const dist = geoDistance(from, arc.to)
    const lift = Math.min(0.06 + dist * 0.08, 0.2)
    const n = 64 // number of small segments we cut the curve into
    const end = arc.p // how much of the path is drawn so far (GSAP animates this)

    // Magenta at the start, gold at the arrival, like the swoosh in the logo.
    const p0 = projection(from) || [0, 0], p1 = projection(arc.to) || [1, 1]
    const grad = ctx.createLinearGradient(p0[0], p0[1], p1[0] + 0.01, p1[1])
    grad.addColorStop(0, COLORS.arcFrom); grad.addColorStop(1, COLORS.arcTo)

    ctx.save()
    ctx.globalAlpha = arc.o
    ctx.strokeStyle = grad
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.shadowColor = COLORS.arcTo; ctx.shadowBlur = 8 // soft glow
    ctx.beginPath()
    // We walk along the path segment by segment. When a part goes behind the globe
    // we "lift the pen" (pen = false), then start a new line where it comes back.
    let pen = false
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * end
      const pt = arcPoint(interp, t, lift)
      if (!visible(pt.ll, pt.k)) { pen = false; continue }
      pen ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)
      pen = true
    }
    ctx.stroke()
    ctx.restore()

    // Destination pin, once the flight has (almost) arrived.
    // `time` keeps growing, so (time * speed) % 1 loops from 0 to 1 again and again:
    // the ring grows and fades out on each loop.
    if (end > 0.98 && visible(arc.to)) {
      const [x, y] = projection(arc.to)
      const pulse = (time * 0.0015) % 1
      ctx.save(); ctx.globalAlpha = arc.o
      ctx.fillStyle = COLORS.pin
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = COLORS.pin; ctx.globalAlpha = arc.o * (1 - pulse)
      ctx.beginPath(); ctx.arc(x, y, 4 + pulse * 14, 0, Math.PI * 2); ctx.stroke()
      ctx.restore()
    }

    // The plane flies at the tip of the line while it's being drawn.
    if (arc.plane && end > 0.01 && end < 0.995) {
      // To point the plane the right way, we take the tip (b) and a point just behind it (a).
      // atan2(dy, dx) gives the angle of the a → b direction.
      const a = arcPoint(interp, Math.max(end - 0.01, 0), lift)
      const b = arcPoint(interp, end, lift)
      if (visible(b.ll, b.k)) {
        ctx.save()
        ctx.globalAlpha = arc.o
        // Move the canvas origin to the tip, then rotate: the plane drawn at (0, 0) lands in the right place and direction.
        ctx.translate(b.x, b.y)
        ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x))
        const s = 1.1 * state.zoom * Math.min(R / 260, 1.3)
        ctx.scale(s, s)
        ctx.fillStyle = '#fff'
        ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6
        ctx.fill(PLANE)
        ctx.restore() // undo translate/rotate/scale for whatever we draw next
      }
    }
  }

  // Draws one full frame. Called many times per second by the GSAP ticker.
  // Each frame starts from a blank canvas, then paints back to front:
  // halo → sphere → grid → land dots → flights → Haryana.
  function render(time = 0) {
    if (!W) return // canvas has no size yet

    // Every drawing call below uses CSS pixels; this transform scales them up to real pixels.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    // Globe radius and center, from the canvas size and the animated zoom/offset.
    R = Math.min(W, H) * 0.38 * state.zoom
    const cx = W / 2 + state.offsetX * W, cy = H / 2
    // rotate() turns the globe so that [state.lon, state.lat] faces us (that's why the values are negative).
    projection.scale(R).translate([cx, cy]).rotate([-state.lon, -state.lat])

    // Halo: a violet glow fading out around the planet.
    const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.35)
    halo.addColorStop(0, COLORS.glow); halo.addColorStop(1, 'rgba(94,81,246,0)')
    ctx.fillStyle = halo
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); ctx.fill()

    // The sphere itself. The gradient's light spot sits top-left, which makes it look 3D.
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
    body.addColorStop(0, COLORS.sphereTop); body.addColorStop(1, COLORS.sphereBottom)
    ctx.fillStyle = body
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fill()

    // Faint grid.
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1
    ctx.beginPath(); path(graticule); ctx.stroke()

    // Land dots. We skip the ones on the back side, and make dots smaller
    // as they get closer to the edge, which adds to the 3D effect.
    // fillRect (tiny squares) is much faster than drawing thousands of circles.
    const center = [state.lon, state.lat]
    const ds = Math.min(Math.max(0.9, R / 260), 1.7) // dot size grows with zoom, but within limits
    ctx.fillStyle = COLORS.dot
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const g = geoDistance(d, center)
      if (g > 1.5) continue // ~86°: behind or right on the edge
      const [x, y] = projection(d)
      const size = ds * (1.3 - g * 0.45)
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
    }

    // Flights.
    for (const arc of state.arcs) drawArc(arc, time)

    // Haryana: the starting point, with its own pulsing ring.
    if (visible(origin)) {
      const [x, y] = projection(origin)
      const pulse = (time * 0.001) % 1
      ctx.fillStyle = COLORS.arcFrom
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = COLORS.arcFrom
      ctx.globalAlpha = (1 - pulse) * state.homePulse
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(x, y, 5 + pulse * 22 * state.homePulse, 0, Math.PI * 2); ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  return { state, resize, render }
}
