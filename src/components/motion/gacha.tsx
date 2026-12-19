import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { GIFTS, giftImage, type GiftType } from '../../lib/types'
import './gacha.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function burst(n: number, heart = false) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const d = 70 + ((i * 37) % 60)
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, r: (i % 2 ? 1 : -1) * 180, d: (i % 4) * 0.03, heart }
  })
}

/** 선물상자가 덜컹거리다 열리며 반쪽 하나가 데굴데굴 굴러 나온다. 끝나면 onDone */
export function GiftGacha({ type, onDone, label }: { type: GiftType; onDone?: () => void; label?: string }) {
  const [open, setOpen] = useState(false)
  const done = useRef(false)
  const cb = useRef(onDone)
  cb.current = onDone
  const timers = useRef<number[]>([])
  const stars = useMemo(() => burst(14), [])
  const name = GIFTS.find((g) => g.type === type)?.name ?? ''

  const doOpen = useCallback(() => {
    setOpen((o) => {
      if (o) return o
      const fast = reduced()
      timers.current.push(
        window.setTimeout(() => {
          if (done.current) return
          done.current = true
          cb.current?.()
        }, fast ? 600 : 1500),
      )
      return true
    })
  }, [])

  useEffect(() => {
    const t = window.setTimeout(doOpen, reduced() ? 200 : 1000)
    const list = timers.current
    list.push(t)
    return () => list.forEach((x) => window.clearTimeout(x))
  }, [doOpen])

  return (
    <div className="gc-stage" data-gift={type}>
      {label && <div className="gc-label">{label}</div>}
      <button type="button" className={`gc-box${open ? ' open' : ''}`} onClick={doOpen} aria-label="선물상자 열기">
        <img className="gc-px" src="/figma/prop-giftbox.png" alt="" draggable={false} />
      </button>
      {open && (
        <>
          <div className="gc-flash" />
          {stars.map((s, i) => (
            <span
              key={i}
              className="gc-star"
              style={{ ['--x' as string]: `${s.x}px`, ['--y' as string]: `${s.y}px`, ['--r' as string]: `${s.r}deg`, ['--d' as string]: `${s.d}s` }}
            />
          ))}
          <div className="gc-half">
            <img className="gc-px" src={giftImage(type, 'half')} alt={name} draggable={false} />
          </div>
          <div className="gc-name" style={{ animationDelay: '.9s' }}>
            {name}
          </div>
        </>
      )}
    </div>
  )
}

/** 두 반쪽이 다가온다. 같으면 합쳐져 한 쌍 그림으로, 다르면 부딪혀 튕겨 나간다. 끝나면 onDone(matched) */
export function GiftMatch({ mine, theirs, onDone }: { mine: GiftType; theirs: GiftType; onDone?: (matched: boolean) => void }) {
  const matched = mine === theirs
  const [hit, setHit] = useState(false)
  const done = useRef(false)
  const cb = useRef(onDone)
  cb.current = onDone
  const hearts = useMemo(() => burst(10, true), [])

  useEffect(() => {
    const fast = reduced()
    const t1 = window.setTimeout(() => {
      setHit(true)
      if (matched && !fast) {
        confetti({ particleCount: 90, spread: 90, origin: { y: 0.55 }, zIndex: 200, disableForReducedMotion: true })
      }
    }, fast ? 200 : 1000)
    const t2 = window.setTimeout(() => {
      if (done.current) return
      done.current = true
      cb.current?.(matched)
    }, fast ? 900 : 3000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [matched])

  const cls = matched ? 'same' : 'diff'
  return (
    <div className={`gm-stage${hit && !matched ? ' shake' : ''}`} data-mine={mine} data-theirs={theirs}>
      <div className={`gm-half left ${cls}`}>
        <img className="gc-px" src={giftImage(mine, 'half')} alt="" draggable={false} />
      </div>
      <div className={`gm-half right ${cls}`}>
        <img className="gc-px" src={giftImage(theirs, 'half')} alt="" draggable={false} />
      </div>
      {hit && matched && (
        <>
          <div className="gm-ring" />
          {hearts.map((s, i) => (
            <span
              key={i}
              className="gm-heart"
              style={{ ['--x' as string]: `${s.x}px`, ['--y' as string]: `${s.y}px`, ['--r' as string]: `${s.r}deg`, ['--d' as string]: `${s.d}s` }}
            />
          ))}
          <div className="gm-pair">
            <img className="gc-px" src={giftImage(mine, 'pair')} alt="" draggable={false} />
          </div>
          <div className="gm-line" style={{ animationDelay: '.7s' }}>완벽한 한 쌍!</div>
        </>
      )}
      {hit && !matched && (
        <>
          <div className="gm-spark">삐칭</div>
          <div className="gm-line" style={{ animationDelay: '.5s' }}>아이고, 짝이 아니네요</div>
        </>
      )}
    </div>
  )
}
