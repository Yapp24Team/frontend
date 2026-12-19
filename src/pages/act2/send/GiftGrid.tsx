import { motion } from 'motion/react'
import { GIFTS, giftImage, type GiftType } from '../../../lib/types'
import './send.css'

/** 8종 반쪽 선물 4x2 선택 격자 (피그마 픽셀 아트) */
export function GiftGrid({ value, onChange }: { value: GiftType | null; onChange: (t: GiftType) => void }) {
  return (
    <div className="sd-grid" role="radiogroup" aria-label="반쪽 선물 선택">
      {GIFTS.map((g, i) => {
        const on = value === g.type
        return (
          <motion.button
            key={g.type}
            type="button"
            role="radio"
            aria-checked={on}
            className="sd-gift"
            data-on={on}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={on ? { opacity: 1, y: 0, scale: [1, 1.12, 0.95, 1.04, 1] } : { opacity: 1, y: 0, scale: 1 }}
            whileTap={{ scaleX: 1.06, scaleY: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 14, delay: on ? 0 : 0.04 * i }}
            onClick={() => onChange(g.type)}
          >
            {on ? (
              <span className="sd-gift-check" aria-hidden>
                OK
              </span>
            ) : null}
            <img className="sd-gift-img" src={giftImage(g.type, 'half')} alt={g.name} />
            <span className="sd-gift-name">{g.name}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

/** 한마디 편지지 미리보기. card-letter.png 프레임 */
export function LetterPreview({
  to,
  message,
  from,
  type,
}: {
  to: string
  message: string
  from: string
  type: GiftType | null
}) {
  return (
    <div className="sd-letter" aria-label="편지 미리보기">
      <img className="sd-letter-bg" src="/figma/card-letter.png" alt="" />
      <div className="sd-letter-in">
        <p className="sd-letter-to">To. {to}</p>
        <p className="sd-letter-body">{message || '한마디를 적으면 여기에 나타납니다'}</p>
        <p className="sd-letter-from">From. {from}</p>
      </div>
      {type ? <img className="sd-letter-gift" src={giftImage(type, 'half')} alt="고른 반쪽 선물" /> : null}
    </div>
  )
}
