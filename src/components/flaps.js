// The split-flap effect (like the departures board), as a reusable function.
// Used by the loader and the page transition. (The menu board has its own copy of the same idea, in Menu.jsx.)
//
// Each .flap element shows a few random letters, then stops on its real letter (stored in data-char).
// Each change comes with a tiny flip around the horizontal axis (rotationX), which makes it feel mechanical.
import gsap from 'gsap'

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// flaps:   the .flap elements, in reading order
// delay:   when to start (seconds)
// stagger: delay between one flap and the next, left to right
// spins:   [min, max] random letters before stopping
// Returns the time (seconds) when the last flap has landed, so a timeline can wait for it.
export function flipFlaps(flaps, { delay = 0, stagger = 0.015, spins = [2, 4], tick = 0.045 } = {}) {
  let end = 0
  flaps.forEach((flap, i) => {
    const final = flap.dataset.char
    const n = spins[0] + Math.floor(Math.random() * (spins[1] - spins[0] + 1))
    const start = delay + i * stagger
    end = Math.max(end, start + (n + 1) * tick)
    // An empty tween used as a clock: it "ticks" n times, and onRepeat runs on every tick.
    gsap.to({}, {
      duration: tick,
      repeat: n,
      delay: start,
      onRepeat: () => {
        if (final !== ' ') flap.textContent = CHARSET[Math.floor(Math.random() * CHARSET.length)]
        gsap.fromTo(flap, { rotationX: -80 }, { rotationX: 0, duration: tick, ease: 'none' })
      },
      onComplete: () => {
        flap.textContent = final // always end on the real letter
        gsap.fromTo(flap, { rotationX: -80 }, { rotationX: 0, duration: 0.08, ease: 'power1.out' })
      },
    })
  })
  return end
}

// Splits a text into flap characters, padded with spaces to `size` (so rows line up).
export const toFlapChars = (text, size = text.length) => text.toUpperCase().padEnd(size, ' ').slice(0, size).split('')
