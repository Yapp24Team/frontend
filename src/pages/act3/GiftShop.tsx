import { useEffect, useState } from 'react'
import { Btn, Cta, Notice, Scene, Txt, errMsg, toast } from '../../components/scene'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { setSanta } from '../../lib/session'
import type { Santa } from '../../lib/types'
import './GiftShop.css'

// 시연용 가상 단체·가상 주소. 실제 단체와 무관하다.
const CHARITY = '동네 나눔센터'
const ADDRESS = '(시연용 주소) 북극시 산타로 25, 동네 나눔센터 물품후원 담당'

type Item = { name: string; unit: string; price: number }

const ITEMS: Item[] = [
  { name: '핫팩', unit: '개', price: 1000 },
  { name: '수면양말', unit: '켤레', price: 3000 },
  { name: '털장갑', unit: '켤레', price: 5000 },
  { name: '목도리', unit: '개', price: 10000 },
]

const STATUS = ['구매 인증 접수', `${CHARITY}로 택배 배송`, `${CHARITY} 수령 확인`, '이웃에게 전달 완료']

const won = (n: number) => `${n.toLocaleString()}원`
const shopUrl = (q: string) => `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(q)}`

type Step = 'pick' | 'buy' | 'proof' | 'track'

const HEAD: Record<Step, [string, string]> = {
  pick: ['물품으로 직접 배달하기', `고른 물건을 쇼핑몰에서 사서\n${CHARITY}로 바로 보냅니다.`],
  buy: ['쇼핑몰에서 사기', '받는 주소만 단체 주소로 바꾸면 됩니다.'],
  proof: ['구매 인증하기', '샀다는 증거를 남겨 주세요.\n단체가 이 주문번호로 도착을 확인합니다.'],
  track: ['구매 인증 접수 완료', `${CHARITY}가 물건 도착을 확인하면\n전달 완료로 바뀝니다.`],
}

/** 후원 화면의 세 번째 선택지: 품목 고르기 → 쇼핑몰 구매 → 구매 인증 → 배달 현황 */
export default function GiftShop({ santa, onBack }: { santa: Santa; onBack: () => void }) {
  const [wasOfficial] = useState(santa.promoted)
  const [pick, setPick] = useState(0)
  const [qty, setQty] = useState(1)
  const [step, setStep] = useState<Step>('pick')
  const [orderNo, setOrderNo] = useState('')
  const [shot, setShot] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const item = ITEMS[pick]
  const amount = item.price * qty
  const goods = `${item.name} ${qty}${item.unit}`

  // 캡처 사진은 서버에 올리지 않고 이 화면에서만 보여 준다.
  useEffect(
    () => () => {
      if (shot) URL.revokeObjectURL(shot)
    },
    [shot],
  )

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS)
      toast('단체 주소를 복사했어요. 쇼핑몰 배송지에 붙여 넣어 주세요.')
    } catch {
      toast('복사가 안 되면 주소를 길게 눌러 복사해 주세요.')
    }
  }

  // 서버는 물품 후원을 접수하면 정식 산타로 발령한다
  const submit = async () => {
    setBusy(true)
    try {
      const res = await api.donate({ santaId: santa.id, item: `${goods} (주문번호 ${orderNo.trim()})`, amount })
      setSanta(res.santa)
      setStep('track')
    } catch (e) {
      toast(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const back = step === 'track' ? false : () => (step === 'buy' ? setStep('pick') : step === 'proof' ? setStep('buy') : onBack())

  return (
    <Scene kind="gift" back={back}>
      <Notice>GIVE A REAL GIFT</Notice>
      <Txt as="h1" size={25} mt={20} tone="plum">
        {HEAD[step][0]}
      </Txt>
      <Txt size={14} mt={8} tone="plum" className="gs-desc">
        {HEAD[step][1]}
      </Txt>

      {step === 'pick' && (
        <div className="gs">
          <div className="gs-items" role="radiogroup" aria-label="보낼 물품">
            {ITEMS.map((it, i) => (
              <button key={it.name} type="button" role="radio" aria-checked={i === pick} onClick={() => setPick(i)}>
                <b>{it.name}</b>약 {won(it.price)} / {it.unit}
              </button>
            ))}
          </div>
          <div className="gs-card gs-qty">
            <span>수량</span>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="수량 줄이기">
              −
            </button>
            <b aria-live="polite">
              {qty}
              {item.unit}
            </b>
            <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="수량 늘리기">
              +
            </button>
          </div>
        </div>
      )}

      {step === 'buy' && (
        <div className="gs">
          <section className="gs-card">
            <h2>1. 단체 주소 복사</h2>
            <p className="gs-address">{ADDRESS}</p>
            <Btn kind="line" onClick={() => void copyAddress()}>
              주소 복사하기
            </Btn>
          </section>
          <section className="gs-card">
            <h2>2. 쇼핑몰에서 {goods} 사기</h2>
            <p>배송지에 위 주소를 붙여 넣고 결제해 주세요. 결제는 쇼핑몰에서 합니다.</p>
            <Btn kind="line" href={shopUrl(item.name)}>
              쇼핑몰에서 {item.name} 찾기
            </Btn>
          </section>
        </div>
      )}

      {step === 'proof' && (
        <section className="gs gs-card">
          <label className="gs-field">
            주문번호
            <input value={orderNo} onChange={(e) => setOrderNo(e.target.value)} maxLength={40} placeholder="쇼핑몰 주문내역의 주문번호" />
          </label>
          <label className="gs-upload">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setShot(URL.createObjectURL(f))
              }}
            />
            {shot ? <img src={shot} alt="주문내역 캡처" /> : <span>+ 주문내역 캡처 올리기</span>}
          </label>
          <p>캡처는 서버에 올라가지 않고 이 화면에서만 보입니다.</p>
        </section>
      )}

      {step === 'track' && (
        <div className="gs">
          <dl className="gs-card gs-rows">
            <div><dt>산타</dt><dd>{santa.codename}</dd></div>
            <div><dt>품목</dt><dd>{goods}</dd></div>
            <div><dt>예상 금액</dt><dd>{won(amount)}</dd></div>
            <div><dt>받는 곳</dt><dd>{CHARITY}</dd></div>
            <div><dt>주문번호</dt><dd>{orderNo.trim()}</dd></div>
          </dl>
          <ol className="gs-card gs-steps" aria-label="배달 현황">
            {STATUS.map((s, i) => (
              <li key={s} className={i === 0 ? 'on' : undefined}>
                <i aria-hidden>{i + 1}</i>
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}

      <Cta>
        <p className="gs-mock">시연용 가상 단체·가상 주소입니다. 실제로 주문하지 마세요.</p>
        {step === 'pick' && <Btn onClick={() => setStep('buy')}>{goods} 보내기</Btn>}
        {step === 'buy' && <Btn onClick={() => setStep('proof')}>다 샀어요, 인증하러 가기</Btn>}
        {step === 'proof' && (
          <Btn busy={busy} disabled={orderNo.trim().length < 4 || !shot} onClick={() => void submit()}>
            구매 인증 제출하기
          </Btn>
        )}
        {step === 'track' && (
          <Btn onClick={() => navigate(wasOfficial ? paths.thanks : paths.promotion)}>{wasOfficial ? '배달 마치기' : '정식 산타 임명장 받기'}</Btn>
        )}
      </Cta>
    </Scene>
  )
}
