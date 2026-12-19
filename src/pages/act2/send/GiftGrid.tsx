import { giftImage, type GiftType } from '../../../lib/types'
import './send.css'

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
  const n = message.length
  const size = n > 36 ? 'xs' : n > 22 ? 's' : 'm'
  return (
    <div className="sd-letter" aria-label="편지 미리보기">
      <img className="sd-letter-bg" src="/figma/card-letter.png" alt="" />
      <div className="sd-letter-in">
        <p className="sd-letter-to">To. {to}</p>
        <p className="sd-letter-body" data-size={size}>
          {message || '한마디를 적으면 여기에 나타납니다'}
        </p>
        <p className="sd-letter-from">From. {from}</p>
      </div>
      {type ? <img className="sd-letter-gift" src={giftImage(type, 'half')} alt="고른 반쪽 선물" /> : null}
    </div>
  )
}
