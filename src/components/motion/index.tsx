import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import confetti from 'canvas-confetti'
import type { Gift } from '../../lib/types'
import { HalfGiftArt, PairGiftArt } from '../art'
import './motion.css'

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function confettiBurst() {
  const colors = [cssVar('--red-20'), cssVar('--green-30'), cssVar('--gold-45'), cssVar('--white')].filter(Boolean)
  const base = { colors, zIndex: 200, disableForReducedMotion: true, shapes: ['star', 'circle', 'square'] as confetti.Shape[], scalar: 1.1 }
  confetti({ ...base, particleCount: 90, spread: 80, startVelocity: 45, origin: { y: 0.65 } })
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 180)
}

export function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453
          return x - Math.floor(x)
        }
        const px = r(7) < 0.3
        const big = r(8) < 0.15
        return {
          px,
          l: `${(r(1) * 100).toFixed(1)}%`,
          s: `${(big ? 7 + r(2) * 3 : 2 + r(2) * 4).toFixed(1)}px`,
          d: `${(9 + r(3) * 10).toFixed(1)}s`,
          dl: `-${(r(4) * 18).toFixed(1)}s`,
          dx: `${((r(5) - 0.5) * 90).toFixed(0)}px`,
          o: (0.35 + r(6) * 0.5).toFixed(2),
        }
      }),
    [],
  )
  return (
    <div className="m-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className={`m-snow__flake${f.px ? ' m-snow__flake--px' : ''}`}
          style={{ '--l': f.l, '--s': f.s, '--d': f.d, '--dl': f.dl, '--dx': f.dx, '--o': f.o } as CSSProperties}
        />
      ))}
    </div>
  )
}

export function Stamp({ text, color = 'red', delay = 0 }: { text: string; color?: 'red' | 'green'; delay?: number }) {
  const tr = (times: number[]) => ({ delay, duration: 0.8, times, ease: 'easeOut' as const })
  return (
    <motion.span
      className={`m-stamp m-stamp--${color}`}
      initial={{ scale: 3, opacity: 0, rotate: -25 }}
      animate={{
        scale: [3, 0.78, 1.14, 0.97, 1],
        scaleY: [1, 0.88, 0.94, 1.03, 1],
        opacity: [0, 0.92, 0.92, 0.92, 0.92],
        rotate: [-25, -12, -6, -9, -8],
        x: [0, 0, -3, 3, 0, 0],
        y: [0, 0, 2, -2, 0, 0],
      }}
      transition={{
        scale: tr([0, 0.3, 0.5, 0.75, 1]),
        scaleY: tr([0, 0.3, 0.5, 0.75, 1]),
        opacity: tr([0, 0.3, 0.5, 0.75, 1]),
        rotate: tr([0, 0.3, 0.5, 0.75, 1]),
        x: tr([0, 0.3, 0.4, 0.5, 0.62, 1]),
        y: tr([0, 0.3, 0.4, 0.5, 0.62, 1]),
      }}
    >
      {text}
      <motion.span
        className="m-stamp__ink"
        aria-hidden="true"
        initial={{ scale: 1, opacity: 0 }}
        animate={{ scale: [1, 1, 1.35], opacity: [0, 0.5, 0] }}
        transition={{ delay: delay + 0.22, duration: 0.7, times: [0, 0.1, 1], ease: 'easeOut' }}
      />
    </motion.span>
  )
}

export function NoticeUnfold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="m-notice">
      <motion.div
        className="m-notice__env"
        initial={{ y: -60, opacity: 0, height: 120 }}
        animate={{
          y: [-60, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
          rotate: [0, 0, -5, 5, -4, 4, -2, 0, 0, 0],
          scale: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0.9],
          height: [120, 120, 120, 120, 120, 120, 120, 120, 120, 0],
        }}
        transition={{
          duration: 2.3,
          times: [0, 0.14, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.78, 1],
          ease: 'easeOut',
          height: { duration: 2.3, times: [0, 0.14, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.82, 1], ease: 'easeInOut' },
        }}
        style={{ perspective: 600, pointerEvents: 'none' }}
      >
        <div className="m-notice__back" />
        <motion.div
          className="m-notice__flap"
          initial={{ rotateX: 0 }}
          animate={{ rotateX: 180 }}
          transition={{ delay: 1.0, type: 'spring', stiffness: 160, damping: 11 }}
          style={{ zIndex: 1 }}
        />
        <motion.div
          className="m-notice__seal"
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: [1, 1.5, 0], opacity: [1, 1, 0] }}
          transition={{ delay: 0.95, duration: 0.3, times: [0, 0.4, 1] }}
        />
        <div className="m-notice__front" style={{ zIndex: 2 }} />
      </motion.div>
      <motion.article
        className="m-notice__paper"
        initial={{ y: 50, opacity: 0, scaleY: 0.15, marginTop: -90 }}
        animate={{ y: [50, -14, 4, 0], opacity: 1, scaleY: [0.15, 1.04, 0.99, 1], marginTop: -90 }}
        transition={{ delay: 1.25, duration: 0.7, times: [0, 0.55, 0.8, 1], ease: 'easeOut', opacity: { delay: 1.25, duration: 0.15 } }}
      >
        <h2 className="m-notice__title">{title}</h2>
        <div className="m-notice__body">{children}</div>
      </motion.article>
    </div>
  )
}

function useLatest<T>(value: T) {
  const ref = useRef(value)
  ref.current = value
  return ref
}

function HalfCard({ gift, side }: { gift: Gift; side: 'left' | 'right' }) {
  return (
    <>
      <HalfGiftArt type={gift.type} side={side} size={88} />
      <span className="m-merge__name">{gift.name}</span>
      <span className="m-merge__story">{gift.message}</span>
    </>
  )
}

const MERGE_TIMES = [0, 0.08, 0.16, 0.23, 0.31, 0.38, 0.46, 0.53, 0.6, 0.67, 0.73, 0.79, 0.88, 1]
const MERGE_X = [-360, -290, -230, -175, -125, -80, -50, -40, -52, -40, 0, -3, 0, 0]
const MERGE_Y = [0, -44, 0, -36, 0, -24, 0, -6, 0, -6, 0, -14, 0, 0]
const MERGE_SX = [1, 0.92, 1.14, 0.94, 1.12, 0.96, 1.08, 1.1, 1, 1.12, 1.14, 1, 1, 1]
const MERGE_SY = [1, 1.1, 0.86, 1.08, 0.88, 1.05, 0.94, 0.92, 1, 0.9, 0.88, 1.05, 1, 1]
const MERGE_ROT = [-20, -12, 0, -6, 0, -3, 0, 0, 0, 0, 0, 0, 0, 0]
const MERGE_OP = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
const MERGE_DUR = 2.6
const MERGE_HIT = MERGE_DUR * 0.73

function mergeAnim(sign: 1 | -1) {
  return {
    x: MERGE_X.map((v) => v * -sign),
    y: MERGE_Y,
    scaleX: MERGE_SX,
    scaleY: MERGE_SY,
    rotate: MERGE_ROT.map((v) => v * -sign),
    opacity: MERGE_OP,
  }
}

function HeartPath() {
  return (
    <svg viewBox="0 0 9 7" width="100%" height="100%" fill="currentColor" shapeRendering="crispEdges">
      <path d="M1 0h3v1h-3z M5 0h3v1h-3z M0 1h9v2H0z M1 3h7v1H1z M2 4h5v1H2z M3 5h3v1H3z M4 6h1v1H4z" />
    </svg>
  )
}

function StarPath() {
  return (
    <svg viewBox="0 0 9 9" width="100%" height="100%" fill="currentColor" shapeRendering="crispEdges">
      <path d="M4 0h1v3h-1z M4 6h1v3h-1z M0 4h3v1H0z M6 4h3v1H6z M3 3h3v3H3z" />
    </svg>
  )
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + 0.2
  const dist = 90 + ((i * 37) % 60)
  return {
    kind: i % 2 === 0 ? 'heart' : 'star',
    color: ['red', 'gold', 'white'][i % 3],
    x: Math.cos(a) * dist,
    y: Math.sin(a) * dist - 20,
    size: 14 + ((i * 7) % 3) * 5,
    rot: (i % 2 === 0 ? 1 : -1) * (20 + i * 9),
  }
})

export function GiftMerge({ left, right, onDone }: { left: Gift; right: Gift; onDone?: () => void }) {
  const doneRef = useLatest(onDone)
  const reduce = useReducedMotion()
  const same = left.type === right.type
  const [joined, setJoined] = useState(false)
  useEffect(() => {
    const t1 = window.setTimeout(() => confettiBurst(), reduce ? 0 : MERGE_HIT * 1000 + 60)
    const t3 = window.setTimeout(() => setJoined(true), reduce ? 0 : MERGE_HIT * 1000 + 250)
    const t2 = window.setTimeout(() => doneRef.current?.(), reduce ? 300 : 3200)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [doneRef, reduce])

  const t = { duration: MERGE_DUR, times: MERGE_TIMES, ease: 'easeInOut' as const }
  const hit = MERGE_HIT
  return (
    <div className="m-merge">
      <motion.div
        className="m-merge__half m-merge__half--l"
        initial={{ x: -360, opacity: 0 }}
        animate={same && joined ? { ...mergeAnim(1), opacity: 0 } : mergeAnim(1)}
        transition={same && joined ? { duration: 0.2 } : t}
      >
        <HalfCard gift={left} side="left" />
      </motion.div>
      <motion.div
        className="m-merge__half m-merge__half--r"
        initial={{ x: 360, opacity: 0 }}
        animate={same && joined ? { ...mergeAnim(-1), opacity: 0 } : mergeAnim(-1)}
        transition={same && joined ? { duration: 0.2 } : t}
      >
        <HalfCard gift={right} side="right" />
      </motion.div>
      {joined && same ? (
        <motion.div
          className="m-merge__pair"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.25, 1], opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <PairGiftArt type={left.type} size={180} />
          <span className="m-merge__name">{left.name} 완성</span>
        </motion.div>
      ) : null}
      {joined && !same ? (
        <motion.div
          className="m-merge__glow"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0.2, 0.8, 0.3] }}
          transition={{ duration: 1.2 }}
        />
      ) : null}
      <motion.div
        className="m-merge__flash"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 0.4, 2.2, 3], opacity: [0, 1, 0.8, 0] }}
        transition={{ delay: hit, duration: 0.9, times: [0, 0.2, 0.6, 1], ease: 'easeOut' }}
      />
      <motion.div
        className="m-merge__ring"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.2, 2.6], opacity: [1, 0] }}
        transition={{ delay: hit, duration: 0.8, ease: 'easeOut' }}
      />
      <motion.div
        className="m-merge__ring m-merge__ring--2"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.2, 3.2], opacity: [0.9, 0] }}
        transition={{ delay: hit + 0.15, duration: 0.9, ease: 'easeOut' }}
      />
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className={`m-merge__spark m-merge__spark--${p.color}`}
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 30], scale: [0, 1.3, 0.8], opacity: [0, 1, 0], rotate: p.rot }}
          transition={{ delay: hit + 0.02 * i, duration: 1.1, times: [0, 0.4, 1], ease: 'easeOut' }}
        >
          {p.kind === 'heart' ? <HeartPath /> : <StarPath />}
        </motion.span>
      ))}
    </div>
  )
}

export function RiseIn({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, type: 'spring', stiffness: 140, damping: 16 }}
    >
      {children}
    </motion.div>
  )
}

export function FadeSlide({ children, k }: { children: ReactNode; k: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={k}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

// 스텁: 연출 세션이 교체한다. export 이름과 props 는 바꾸지 않는다.
export { GiftGacha, GiftMatch } from './gacha'
