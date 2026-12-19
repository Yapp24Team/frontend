import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Santa } from '../../lib/types'
import { setSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { Page, Button, BottomCTA, toast, DeptBar } from '../../components/ui'
import { Pop } from './fx'
import './GiftShop.css'

// 시연용 가상 브랜드·가상 단체. 실제 업체·단체와 무관하다.
const BRAND = '따숨상회'
const CHARITY = '동네 나눔센터'

type Item = { name: string; unit: string; price: number; voucher?: boolean }

const ITEMS: Item[] = [
  { name: '붕어빵 교환권', unit: '장', price: 500, voucher: true },
  { name: '핫팩', unit: '개', price: 1000 },
  { name: '수면양말', unit: '켤레', price: 3000 },
  { name: '털장갑', unit: '켤레', price: 5000 },
  { name: '목도리', unit: '개', price: 10000 },
]

const STATUS = ['결제 완료', `${BRAND} 발주 접수`, `${CHARITY}로 묶음 출고`, `${CHARITY} 수령 확인`, '이웃에게 전달 완료']

const won = (n: number) => `${n.toLocaleString()}원`

export default function GiftShop({ santa, onBack }: { santa: Santa; onBack: () => void }) {
  const [pick, setPick] = useState(1)
  const [qty, setQty] = useState(1)
  const [step, setStep] = useState<'pick' | 'pay' | 'track'>('pick')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(0)
  const [orderNo] = useState(() => `SANTA-${Date.now().toString().slice(-6)}`)

  const item = ITEMS[pick]
  const amount = item.price * qty
  const brandPart = Math.round(amount * 0.85)
  const fee = Math.round(amount * 0.03)
  const ops = amount - brandPart - fee

  // 시연용: 배달 상태를 빠르게 진행시킨다. 실제로는 주 1회 묶음 배송.
  useEffect(() => {
    if (step !== 'track' || done >= STATUS.length - 1) return
    const t = setTimeout(() => setDone((d) => d + 1), 1100)
    return () => clearTimeout(t)
  }, [step, done])

  const pay = async () => {
    setLoading(true)
    try {
      const res = await api.donate({ santaId: santa.id, item: `${item.name} ${qty}${item.unit}`, amount })
      setSanta(res.santa)
      setStep('track')
      window.scrollTo(0, 0)
    } catch (e) {
      toast(e instanceof Error ? e.message : '결제에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const promote = async () => {
    setLoading(true)
    try {
      const s = await api.promote(santa.id)
      setSanta(s)
      navigate('/promotion')
    } catch (e) {
      toast(e instanceof Error ? e.message : '발령 처리에 실패했습니다.')
      setLoading(false)
    }
  }

  if (step === 'track') {
    const finished = done >= STATUS.length - 1
    return (
      <Page bg="paper">
        <DeptBar dept="hr" step="5/5" />
        <div className="gs-wrap">
          <Pop>
            <section className="gs-receipt">
              <p className="gs-receipt-tag">배달 접수증</p>
              <p className="gs-receipt-no">{orderNo}</p>
              <dl className="gs-rows">
                <div><dt>산타</dt><dd>{santa.codename}</dd></div>
                <div><dt>품목</dt><dd>{item.name} {qty}{item.unit}</dd></div>
                <div><dt>결제 금액</dt><dd>{won(amount)}</dd></div>
                <div><dt>보내는 곳</dt><dd>{BRAND} → {CHARITY}</dd></div>
                <div><dt>브랜드 매칭</dt><dd className="gs-match">+1{item.unit} 더 (브랜드 부담)</dd></div>
              </dl>
            </section>
          </Pop>

          <section className="gs-track">
            <h2 className="gs-h2">배달 추적</h2>
            <ol className="gs-steps">
              {STATUS.map((s, i) => (
                <li key={s} className={i <= done ? 'on' : ''}>
                  <span className="gs-dot">{i <= done ? '✓' : i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="gs-note">
              시연에서는 빠르게 진행됩니다. 실제로는 결제를 주 1회 모아 {BRAND}가 {CHARITY}로 한 번에 보내고,
              단체의 수령 확인과 전달 보고서로 상태가 바뀝니다.
              {item.voucher && ' 먹거리는 실물 대신 교환권으로 단체에 전달됩니다.'}
            </p>
          </section>

          {finished && (
            <Pop>
              <section className="gs-report">
                <p className="gs-report-tag">{CHARITY} 전달 보고</p>
                <p>
                  {item.name} {qty + 1}{item.unit}(내 결제 {qty} + 브랜드 매칭 1)을 이웃에게 전달했습니다.
                </p>
              </section>
            </Pop>
          )}
        </div>
        <BottomCTA>
          <Button full loading={loading} disabled={!finished} onClick={promote}>
            {finished ? '배달 실적 인정, 정식 발령받기' : '배달 중…'}
          </Button>
        </BottomCTA>
      </Page>
    )
  }

  return (
    <Page bg="paper">
      <DeptBar dept="hr" step="5/5" />
      <div className="gs-wrap">
        <button type="button" className="gs-back" onClick={step === 'pay' ? () => setStep('pick') : onBack}>
          ‹ 뒤로
        </button>
        <header className="gs-head">
          <h1 className="gs-title">{step === 'pick' ? '기프티콘으로 배달하기' : '결제 확인'}</h1>
          <p className="gs-desc">
            {step === 'pick'
              ? `고른 물건은 내가 받지 않고, ${BRAND}가 ${CHARITY}로 바로 보냅니다.`
              : '내 돈이 어디로 가는지 그대로 보여 드립니다.'}
          </p>
        </header>

        {step === 'pick' ? (
          <>
            <ul className="gs-items">
              {ITEMS.map((it, i) => (
                <li key={it.name}>
                  <button type="button" className={`gs-item${i === pick ? ' on' : ''}`} onClick={() => setPick(i)}>
                    <b>{it.name}</b>
                    <span>{won(it.price)} / {it.unit}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="gs-qty">
              <span>수량</span>
              <div>
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="수량 줄이기">−</button>
                <b>{qty}{item.unit}</b>
                <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="수량 늘리기">+</button>
              </div>
            </div>
            <p className="gs-match-info">
              {BRAND} 매칭 진행 중: 내가 1개 보내면 브랜드가 1개 더 (선착순 한도 안, 1인 1회)
            </p>
          </>
        ) : (
          <section className="gs-bill">
            <div className="gs-bill-top">
              <span>{item.name} {qty}{item.unit}</span>
              <b>{won(amount)}</b>
            </div>
            <dl className="gs-rows">
              <div><dt>{BRAND} (물품·묶음 배송)</dt><dd>{won(brandPart)}</dd></div>
              <div><dt>결제 수수료</dt><dd>{won(fee)}</dd></div>
              <div><dt>서비스 운영비</dt><dd>{won(ops)}</dd></div>
            </dl>
            <p className="gs-note">받는 곳: {CHARITY}. 묶음 출고 전에는 취소할 수 있습니다.</p>
          </section>
        )}

        <p className="gs-mock">시연용 모의 결제입니다. 실제 돈은 나가지 않으며, 브랜드·단체 이름은 가상입니다.</p>
      </div>

      <BottomCTA>
        {step === 'pick' ? (
          <Button full onClick={() => setStep('pay')}>
            {won(amount)} 결제하기
          </Button>
        ) : (
          <Button full loading={loading} onClick={pay}>
            모의 결제 완료하기
          </Button>
        )}
      </BottomCTA>
    </Page>
  )
}
