// Where to point the camera so that several places all fit on the visible side of the globe.
// Used by the home page globe story (stops with several flights) and by the mini globes of the inner pages.
//
// The idea: we look for the point of the globe that is as close as possible to ALL the places.
// We simply try every point of a 5° grid and keep the one whose farthest place is the nearest.
// ~2,600 tries of a few distances each: instant, and it only runs when a globe is created.
import { geoDistance } from 'd3-geo'

// places: [[lon, lat], ...]
// Returns { center: [lon, lat], far: the angle (radians) from the center to the farthest place }.
export function centerOn(places) {
  let center = places[0], far = Infinity
  for (let lat = -60; lat <= 80; lat += 5) {
    for (let lon = -180; lon < 180; lon += 5) {
      const d = Math.max(...places.map((p) => geoDistance([lon, lat], p)))
      if (d < far) { far = d; center = [lon, lat] }
    }
  }
  return { center, far }
}
