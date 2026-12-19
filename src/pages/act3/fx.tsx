import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import './fx.css'

// 순차 등장: 아래에서 통통 튀며 올라온다
export function Pop({
  children,
  delay = 0,
  className,
  style,
}: {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 28, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 380, damping: 16, mass: 0.8 }}
    >
      {children}
    </motion.div>
  )
}

// 쫀득한 버튼 (누르면 납작, 떼면 튕김)
export function Squish({
  children,
  className,
  onClick,
  ariaPressed,
  ariaLabel,
  style,
  disabled,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  ariaPressed?: boolean
  ariaLabel?: string
  style?: CSSProperties
  disabled?: boolean
}) {
  return (
    <motion.button
      type="button"
      className={className}
      style={style}
      onClick={onClick}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      disabled={disabled}
      whileTap={{ scaleX: 1.08, scaleY: 0.88 }}
      transition={{ type: 'spring', stiffness: 600, damping: 12 }}
    >
      {children}
    </motion.button>
  )
}

// 숫자 카운트업
export function useCountUp(target: number, delayMs = 0, durationMs = 1100): number {
  const reduce = useReducedMotion()
  const [v, setV] = useState(0)
  useEffect(() => {
    if (reduce) {
      setV(target)
      return
    }
    let raf = 0
    let t0 = 0
    const start = window.setTimeout(() => {
      const tick = (t: number) => {
        if (!t0) t0 = t
        const p = Math.min(1, (t - t0) / durationMs)
        const e = 1 - Math.pow(1 - p, 3)
        setV(Math.round(target * e))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, delayMs)
    return () => {
      window.clearTimeout(start)
      cancelAnimationFrame(raf)
    }
  }, [target, delayMs, durationMs, reduce])
  return v
}

export function CountUp({ value, delay = 0, suffix = '' }: { value: number; delay?: number; suffix?: string }) {
  const v = useCountUp(value, delay * 1000)
  return (
    <>
      {v.toLocaleString('ko-KR')}
      {suffix}
    </>
  )
}

// 반짝이 (별 모양 4개를 주변에 흩뿌림)
const SPARKS: [number, number, number][] = [
  [8, 12, 0],
  [88, 6, 0.5],
  [94, 58, 1.0],
  [2, 66, 1.5],
  [50, -4, 0.8],
]
export function Sparkles() {
  return (
    <div className="fx-sparkles" aria-hidden="true">
      {SPARKS.map(([x, y, d], i) => (
        <span key={i} className="fx-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
      ))}
    </div>
  )
}

// 둥실둥실 idle
export function Float({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`fx-float ${className}`}>{children}</div>
}
