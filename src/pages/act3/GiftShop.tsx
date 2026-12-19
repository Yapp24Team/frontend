import { useState } from 'react'
import { Btn, Cta, Notice, Scene, Txt, errMsg, toast } from '../../components/scene'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { setSanta } from '../../lib/session'
import type { Santa } from '../../lib/types'
import './GiftShop.css'

// 시연용 가상 판매처·가상 단체. 실제 업체·단체와 무관하다.
const SELLER = '따숨상회'
const CHARITY = '동네 나눔센터'
const DEADLINE = '12월 26일'

// box: 한 상자 분량, filled: 이번 상자에 이미 모인 수 (시연용 숫자)
type Item = { name: string; unit: string; price: number; box: number; filled: number }

const ITEMS: Item[] = [
  { name: '핫팩', unit: '개', price: 1000, box: 100, filled: 72 },
  { name: '수면양말', unit: '켤레', price: 3000, box: 50, filled: 31 },
  { name: '털장갑', unit: '켤레', price: 5000, box: 50, filled: 18 },
  { name: '목도리', unit: '개', price: 10000, box: 30, filled: 9 },
]

const STAGES = [
  ['확인 대기', '결제했어요를 누른 지금'],
  ['구매 확인', `상자 마감 때 ${SELLER} 주문 목록의 산타 코드와 대조`],
  ['전달 완료', `${CHARITY}가 상자를 받고 한 번 확인`],
]

const won = (n: number) => `${n.toLocaleString()}원`

type Step = 'pick' | 'seller' | 'track'

const HEAD: Record<Step, [string, string]> = {
  pick: ['물품으로 직접 배달하기', `물건을 고르면 모아서\n상자째 ${CHARITY}로 보냅니다.`],
  seller: ['판매처에서 결제하기', '산타 코드를 붙여 넣고 결제하면\n누가 샀는지 자동으로 확인돼요.'],
  track: ['배달 접수 완료', '상자가 차거나 마감일이 되면\n한 번에 출발합니다.'],
}

function BoxBar({ item, add }: { item: Item; add: number }) {
  const now = Math.min(item.box, item.filled + add)
  const left = item.box - now
  return (
    <div className="gs-card gs-box">
      <p>
        이번 상자 {item.name} <b>{now} / {item.box}{item.unit}</b>
      </p>
      <div className="gs-bar" role="progressbar" aria-valuemin={0} aria-valuemax={item.box} aria-valuenow={now}>
        <span style={{ width: `${(now / item.box) * 100}%` }} />
      </div>
      <p className="gs-small">
        {left > 0 ? `${left}${item.unit}만 더 차면 바로 출발 · 늦어도 ${DEADLINE} 출발` : `상자가 다 찼어요. 곧 ${CHARITY}로 출발합니다.`}
      </p>
    </div>
  )
}

/** 후원 화면의 세 번째 선택지: 품목 고르기 → 판매처 결제(산타 코드) → 묶음 배달 접수 */
export default function GiftShop({ santa, onBack }: { santa: Santa; onBack: () => void }) {
  const [wasOfficial] = useState(santa.promoted)
  const [pick, setPick] = useState(0)
  const [qty, setQty] = useState(1)
  const [step, setStep] = useState<Step>('pick')
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)

  const code = `SANTA-${santa.id}`
  const item = ITEMS[pick]
  const amount = item.price * qty
  const goods = `${item.name} ${qty}${item.unit}`
  const codeOk = typed.trim().toUpperCase() === code

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      toast('산타 코드를 복사했어요. 판매처의 산타 코드 칸에 붙여 넣어 주세요.')
    } catch {
      toast('복사가 안 되면 코드를 직접 적어 주세요.')
    }
  }

  const pasteCode = async () => {
    try {
      setTyped(await navigator.clipboard.readText())
    } catch {
      setTyped(code)
    }
  }

  // 서버는 물품 후원을 접수하면 정식 산타로 발령한다 (상태: 확인 대기)
  const pay = async () => {
    setBusy(true)
    try {
      const res = await api.donate({ santaId: santa.id, item: `${goods} (${SELLER} 기부용, 산타 코드 ${code})`, amount })
      setSanta(res.santa)
      setStep('track')
    } catch (e) {
      toast(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const back = step === 'track' ? false : () => (step === 'seller' ? setStep('pick') : onBack())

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
                <b>{it.name}</b>
                {won(it.price)} / {it.unit}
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
          <BoxBar item={item} add={0} />
        </div>
      )}

      {step === 'seller' && (
        <div className="gs">
          <section className="gs-card">
            <h2>1. 내 산타 코드 복사</h2>
            <p className="gs-code">{code}</p>
            <Btn kind="line" onClick={() => void copyCode()}>
              코드 복사하기
            </Btn>
          </section>
          <section className="gs-card gs-seller">
            <p className="gs-small">{SELLER} 쇼핑몰 (시연용 가상 화면)</p>
            <h2>[솔로의조건 기부용] {item.name}</h2>
            <dl className="gs-rows">
              <div><dt>수량</dt><dd>{goods}</dd></div>
              <div><dt>금액</dt><dd>{won(amount)}</dd></div>
              <div><dt>배송</dt><dd>배송지 입력 없음 · {CHARITY}로 상자째 발송</dd></div>
            </dl>
            <label className="gs-field">
              2. 산타 코드
              <span className="gs-paste">
                <input value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={20} placeholder="SANTA-0000" />
                <button type="button" onClick={() => void pasteCode()}>
                  붙여넣기
                </button>
              </span>
            </label>
            {typed && !codeOk && <p className="gs-small gs-warn">내 산타 코드와 달라요. 다시 확인해 주세요.</p>}
          </section>
        </div>
      )}

      {step === 'track' && (
        <div className="gs">
          <dl className="gs-card gs-rows">
            <div><dt>산타 코드</dt><dd>{code}</dd></div>
            <div><dt>품목</dt><dd>{goods}</dd></div>
            <div><dt>금액</dt><dd>{won(amount)}</dd></div>
            <div><dt>보내는 곳</dt><dd>{SELLER} → {CHARITY}</dd></div>
          </dl>
          <BoxBar item={item} add={qty} />
          <ol className="gs-card gs-steps" aria-label="정식 산타 인증 단계">
            {STAGES.map(([t, d], i) => (
              <li key={t} className={i === 0 ? 'on' : undefined}>
                <i aria-hidden>{i + 1}</i>
                <span>
                  {t}
                  <small>{d}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <Cta>
        <p className="gs-mock">시연용 가상 판매처·가상 단체입니다. 실제 결제는 일어나지 않아요.</p>
        {step === 'pick' && <Btn onClick={() => setStep('seller')}>{goods} 보내기</Btn>}
        {step === 'seller' && (
          <Btn busy={busy} disabled={!codeOk} onClick={() => void pay()}>
            {won(amount)} 결제했어요
          </Btn>
        )}
        {step === 'track' && (
          <Btn onClick={() => navigate(wasOfficial ? paths.ending : paths.promotion)}>{wasOfficial ? '배달 마치기' : '정식 산타 임명장 받기'}</Btn>
        )}
      </Cta>
    </Scene>
  )
}
