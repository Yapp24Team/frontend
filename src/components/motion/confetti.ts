import confetti from 'canvas-confetti'

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export function confettiBurst() {
  const colors = [cssVar('--red-20'), cssVar('--green-30'), cssVar('--gold-45'), cssVar('--white')].filter(Boolean)
  const base = { colors, zIndex: 200, disableForReducedMotion: true, shapes: ['star', 'circle', 'square'] as confetti.Shape[], scalar: 1.1 }
  confetti({ ...base, particleCount: 90, spread: 80, startVelocity: 45, origin: { y: 0.65 } })
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 180)
}
