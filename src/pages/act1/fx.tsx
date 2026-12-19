import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, animate, useReducedMotion } from 'motion/react'
import './fx.css'

/** 통통 튀며 등장하는 항목. 부모에서 index로 stagger 지연을 준다. */
export function Pop({ children, i = 0, className, from = 'up' }: { children: ReactNode; i?: number; className?: string; from?: 'up' | 'zoom' }) {
  const initial = from === 'zoom' ? { opacity: 0, scale: 0.4 } : { opacity: 0, y: 28, scaleY: 0.85, scaleX: 1.04 }
  return (
    <motion.div
      className={className}
      initial={initial}
      animate={{ opacity: 1, y: 0, scale: 1, scaleX: 1, scaleY: 1 }}
      transition={{ delay: 0.08 + i * 0.1, type: 'spring', stiffness: 360, damping: 15, mass: 0.8 }}
    >
      {children}
    </motion.div>
  )
}

/** 살짝 위아래로 흔들리는 idle 모션 (transform만 사용) */
export function Bob({ children, amp = 6, dur = 2.4 }: { children: ReactNode; amp?: number; dur?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -amp, 0], rotate: [-2, 2, -2], scaleY: [1, 1.03, 0.98, 1] }}
      transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}

/** 눌렀을 때 쫀득하게 찌그러지는 래퍼 */
export function Squish({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <motion.div
      className={className}
      whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
      transition={{ type: 'spring', stiffness: 600, damping: 12 }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}

/** 숫자 카운트업 */
export function CountUp({ to, delay = 0, dur = 1.1, suffix = '' }: { to: number; delay?: number; dur?: number; suffix?: string }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) {
      setV(to)
      return
    }
    const c = animate(0, to, { delay, duration: dur, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [to, delay, dur, reduce])
  return (
    <>
      {v.toLocaleString('ko-KR')}
      {suffix}
    </>
  )
}

const SPOTS: [number, number, number][] = [
  [8, 12, 0],
  [90, 18, 0.6],
  [14, 78, 1.1],
  [86, 70, 0.3],
  [50, 4, 0.9],
]

/** 반짝이 파티클 (4갈래 별, transform/opacity 애니메이션) */
export function Sparkles() {
  return (
    <>
      {SPOTS.map(([x, y, d], i) => (
        <span key={i} className="fx-spark" aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, '--d': `${d}s` } as CSSProperties} />
      ))}
    </>
  )
}
