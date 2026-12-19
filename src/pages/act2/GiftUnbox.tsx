import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HalfGiftArt } from '../../components/art'
import { confettiBurst } from '../../components/motion'
import { GIFTS, type GiftType } from '../../lib/types'
import { Pop, Sparkles } from './shared'
import './unbox.css'

// 공유 링크로 들어온 친구가 가장 먼저 보는 "선물깡".
// 포장된 상자를 누르면 흔들리다 터지고, 안에서 반쪽 선물이 나온다.
// 선물 종류는 URL(?gift=)로 바로 알 수 있어서 API 를 기다리지 않는다.

const SHAKE_MS = 900

type Props = {
  /** 선물 종류. 아직 모르면(URL 에 없고 API 도 아직) null */
  type: GiftType | null
  /** 보낸 사람 코드네임과 한마디 (API 가 오면 채워진다) */
  from?: { codename: string; message: string } | null
  /** 선물을 다 본 뒤 다음 단계로 */
  onNext: () => void
}

export function GiftUnbox({ type, from, onNext }: Props) {
  const [stage, setStage] = useState<'closed' | 'shaking' | 'open'>('closed')
  const info = type ? GIFTS.find((g) => g.type === type) : null

  const open = () => {
    if (stage !== 'closed' || !type) return
    setStage('shaking')
    window.setTimeout(() => {
      setStage('open')
      confettiBurst()
    }, SHAKE_MS)
  }

  return (
    <div className="ub">
      <AnimatePresence mode="wait" initial={false}>
        {stage !== 'open' ? (
          <motion.div
            key="box"
            className="ub-stage"
            exit={{ scale: 1.6, opacity: 0, transition: { duration: 0.25 } }}
          >
            <Pop>
              <p className="ub-eyebrow">산타 인사팀 택배</p>
              <h1 className="ub-title">선물이 도착했습니다</h1>
            </Pop>
            <motion.button
              type="button"
              className="ub-box"
              onClick={open}
              disabled={!type}
              aria-label="선물 상자 열기"
              animate={
                stage === 'shaking'
                  ? { rotate: [0, -12, 12, -16, 16, -8, 8, 0], scale: [1, 1.05, 1.05, 1.1, 1.1, 1.15, 1.2, 1.25] }
                  : { rotate: [0, -4, 4, 0], y: [0, -6, 0, 0] }
              }
              transition={
                stage === 'shaking'
                  ? { duration: SHAKE_MS / 1000, ease: 'easeInOut' }
                  : { duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }
              }
            >
              <Sparkles count={6} />
              <img src="/figma/prop-giftbox.png" alt="선물 상자" width={176} height={176} style={{ imageRendering: 'pixelated', objectFit: 'contain' }} />
            </motion.button>
            <Pop i={2}>
              <p className="ub-hint">{type ? '상자를 눌러 열어보세요' : '상자를 확인하는 중…'}</p>
            </Pop>
          </motion.div>
        ) : (
          <motion.div key="gift" className="ub-stage">
            <motion.div
              className="ub-gift"
              initial={{ scale: 0.2, y: 60, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 12 }}
            >
              <span className="ub-glow" aria-hidden />
              {type && <HalfGiftArt type={type} size={168} side="left" />}
            </motion.div>
            <Pop i={2}>
              <h1 className="ub-title">{info?.name}</h1>
              <p className="ub-desc">{info?.description}</p>
            </Pop>
            <Pop i={4}>
              <p className="ub-half">…그런데 반쪽입니다.</p>
            </Pop>
            {from && (
              <Pop i={5} className="ub-letter">
                <img className="ub-letter-bg" src="/figma/card-letter.png" alt="편지지" style={{ imageRendering: 'pixelated' }} />
                <div className="ub-letter-text">
                  <span className="ub-letter-to">To. 나의 솔로 친구</span>
                  {from.message && <p className="ub-letter-msg">{from.message}</p>}
                  <span className="ub-letter-from">From. {from.codename}</span>
                </div>
              </Pop>
            )}
            <Pop i={6} className="ub-next">
              <button type="button" className="ub-next-btn" onClick={onNext}>
                나머지 반쪽은 어디에? ›
              </button>
            </Pop>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
