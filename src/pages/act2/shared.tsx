import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { GIFTS, type Gift, type GiftType } from '../../lib/types'
import { Button, Loading } from '../../components/ui'
import { HalfGiftArt, SantaMascot } from '../../components/art'
import './act2.css'

type Mood = 'idle' | 'happy' | 'sad' | 'wink' | 'shock'

/** 순차 등장용 래퍼. i 번째 요소가 통통 튀며 올라온다. */
export function Pop({ children, i = 0, className }: { children: ReactNode; i?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.08 + i * 0.1, type: 'spring', stiffness: 360, damping: 15, mass: 0.8 }}
    >
      {children}
    </motion.div>
  )
}

/** 살짝 흔들리는 마스코트 */
export function Mascot({ mood = 'idle', size = 72, hop = false }: { mood?: Mood; size?: number; hop?: boolean }) {
  return (
    <span className={hop ? 'a2-hop' : 'a2-idle'} style={{ width: size, height: size }}>
      <SantaMascot size={size} mood={mood} />
    </span>
  )
}

/** 반짝이 파티클 (transform, opacity 만 사용) */
export function Sparkles({ count = 6 }: { count?: number }) {
  const spots = [
    { l: '6%', t: '10%' },
    { l: '88%', t: '8%' },
    { l: '94%', t: '52%' },
    { l: '3%', t: '60%' },
    { l: '76%', t: '88%' },
    { l: '20%', t: '92%' },
    { l: '50%', t: '2%' },
    { l: '60%', t: '96%' },
  ].slice(0, count)
  return (
    <>
      {spots.map((s, i) => (
        <i key={i} className="a2-spark" aria-hidden style={{ left: s.l, top: s.t, animationDelay: `${i * 0.37}s` }} />
      ))}
    </>
  )
}

/** 숫자 카운트업 */
export function CountUp({ to, suffix = '', ms = 1100 }: { to: number; suffix?: string; ms?: number }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, ms, reduce])
  return (
    <span className="a2-count">
      {v}
      {suffix}
    </span>
  )
}

export function GiftCard({
  gift,
  owner,
  animate = true,
  half,
}: {
  gift: Gift
  owner?: string
  animate?: boolean
  half?: 'left' | 'right'
}) {
  return (
    <motion.article
      className="a2-gift"
      initial={animate ? { opacity: 0, y: 50, scale: 0.8, rotate: -6 } : false}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      whileTap={{ scaleX: 1.04, scaleY: 0.94 }}
      transition={{ type: 'spring', stiffness: 320, damping: 13, mass: 0.9 }}
    >
      <Sparkles count={4} />
      <span className="a2-idle a2-gift-icon">
        <HalfGiftArt type={gift.type} size={96} side={half ?? 'left'} />
      </span>
      <h2 className="a2-gift-name">{gift.name}</h2>
      {gift.message ? <p className="a2-bubble">{gift.message}</p> : null}
      {owner ? <span className="a2-gift-owner">{owner}</span> : null}
    </motion.article>
  )
}

/** 4종 반쪽 선물 2x2 선택 그리드 */
export function GiftPicker({ value, onChange }: { value: GiftType | null; onChange: (t: GiftType) => void }) {
  return (
    <div className="a2-picker" role="radiogroup" aria-label="반쪽 선물 선택">
      {GIFTS.map((g, i) => {
        const on = value === g.type
        return (
          <motion.button
            key={g.type}
            type="button"
            role="radio"
            aria-checked={on}
            className="a2-pick"
            data-on={on}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={on ? { opacity: 1, y: 0, scale: [1, 1.1, 0.96, 1.03, 1] } : { opacity: 1, y: 0, scale: 1 }}
            whileTap={{ scaleX: 1.06, scaleY: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 14, delay: on ? 0 : 0.06 * i }}
            onClick={() => onChange(g.type)}
          >
            {on ? <span className="a2-pick-check" aria-hidden>OK</span> : null}
            <span className={on ? 'a2-hop' : 'a2-idle'}>
              <HalfGiftArt type={g.type} size={72} side="left" />
            </span>
            <b className="a2-pick-name">{g.name}</b>
            <span className="a2-pick-desc">{g.description}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

export const MESSAGE_EXAMPLES = ['너도 손 시렵지?', '꼬리는 내가 먹었다', '올해도 우리 둘이네', '나머지 반쪽은 네가 가져']

export function Head({
  eyebrow,
  title,
  sub,
  mood,
  size = 76,
}: {
  eyebrow?: string
  title: string
  sub?: ReactNode
  mood?: Mood
  size?: number
}) {
  return (
    <Pop>
      <header className="a2-head">
        <div className="a2-head-text">
          {eyebrow ? <span className="a2-eyebrow">{eyebrow}</span> : null}
          <h1 className="a2-title">{title}</h1>
        </div>
        {mood ? <Mascot mood={mood} size={size} /> : null}
      </header>
      {sub ? <p className="a2-sub">{sub}</p> : null}
    </Pop>
  )
}

/** 로딩 화면: 마스코트가 통통 뛰며 기다린다 */
export function Wait({ message, mood = 'shock' }: { message: string; mood?: Mood }) {
  return (
    <div className="a2-center a2-wait-screen">
      <Mascot mood={mood} size={104} hop />
      <Loading message={message} mascot={false} />
    </div>
  )
}

/** 에러, 빈 상태 */
export function EmptyState({
  title,
  sub,
  action,
  onAction,
}: {
  title: string
  sub: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="a2-center">
      <div className="a2-empty">
        <Pop>
          <Mascot mood="sad" size={112} />
        </Pop>
        <Pop i={1}>
          <h1 className="a2-title a2-title--center">{title}</h1>
        </Pop>
        <Pop i={2}>
          <p className="a2-sub a2-sub--center">{sub}</p>
        </Pop>
        <Pop i={3}>
          <Button color="gold" onClick={onAction}>
            {action}
          </Button>
        </Pop>
      </div>
    </div>
  )
}

export function Dots() {
  return (
    <span className="a2-dots" aria-hidden>
      <i />
      <i />
      <i />
    </span>
  )
}

export function errMsg(e: unknown) {
  return e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.'
}

/** 카드 제목과 겹치지 않게, AI 통지서 첫 줄이 "…통지서"로 끝나는 제목 줄이면 빼고 돌려준다. */
export function stripNoticeTitle(text: string) {
  const [first, ...rest] = text.split('\n')
  if (!/통지서\s*$/.test(first) || rest.length === 0) return text
  return rest.join('\n').replace(/^\s*\n/, '')
}
