import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Santa } from '../../lib/types'
import { setSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { Page, Button, BottomCTA, TextField, toast, DeptBar } from '../../components/ui'
import { Pop } from './fx'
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

export default function GiftShop({ santa, onBack }: { santa: Santa; onBack: () => void }) {
  const [pick, setPick] = useState(0)
  const [qty, setQty] = useState(1)
  const [step, setStep] = useState<Step>('pick')
  const [orderNo, setOrderNo] = useState('')
  const [shot, setShot] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const item = ITEMS[pick]
  const amount = item.price * qty

  // 캡처 사진은 서버에 올리지 않고 이 화면에서만 보여 준다.
  useEffect(() => () => {
    if (shot) URL.revokeObjectURL(shot)
  }, [shot])

  const go = (s: Step) => {
    setStep(s)
    window.scrollTo(0, 0)
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS)
      toast('단체 주소를 복사했습니다. 쇼핑몰 배송지에 붙여 넣어 주십시오.')
    } catch {
      toast('복사가 안 되면 주소를 길게 눌러 복사해 주십시오.')
    }
  }

  const submit = async () => {
    setLoading(true)
    try {
      const res = await api.donate({ santaId: santa.id, item: `${item.name} ${qty}${item.unit} (주문번호 ${orderNo.trim()})`, amount })
      setSanta(res.santa)
      go('track')
    } catch (e) {
      toast(e instanceof Error ? e.message : '인증 접수에 실패했습니다.')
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

  const back = () => {
    if (step === 'buy') go('pick')
    else if (step === 'proof') go('buy')
    else onBack()
  }

  if (step === 'track') {
    return (
      <Page bg="paper">
        <DeptBar dept="hr" step="5/5" />
        <div className="gs-wrap">
          <Pop>
            <section className="gs-receipt">
              <p className="gs-receipt-tag">구매 인증 접수증</p>
              <dl className="gs-rows">
                <div><dt>산타</dt><dd>{santa.codename}</dd></div>
                <div><dt>품목</dt><dd>{item.name} {qty}{item.unit}</dd></div>
                <div><dt>예상 금액</dt><dd>{won(amount)}</dd></div>
                <div><dt>받는 곳</dt><dd>{CHARITY}</dd></div>
                <div><dt>주문번호</dt><dd>{orderNo.trim()}</dd></div>
              </dl>
              {shot && <img className="gs-shot" src={shot} alt="주문내역 캡처" />}
            </section>
          </Pop>

          <section className="gs-track">
            <h2 className="gs-h2">배달 현황</h2>
            <ol className="gs-steps">
              {STATUS.map((s, i) => (
                <li key={s} className={i === 0 ? 'on' : ''}>
                  <span className="gs-dot">{i === 0 ? '✓' : i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="gs-note">
              지금은 내가 올린 인증만 접수된 상태입니다. {CHARITY}가 주문번호로 물건 도착을 확인하면 "전달 완료"로 바뀝니다.
            </p>
          </section>
        </div>
        <BottomCTA>
          <Button full loading={loading} onClick={promote}>
            배달 실적 보고하고 발령받기
          </Button>
        </BottomCTA>
      </Page>
    )
  }

  const head = {
    pick: ['물품으로 직접 배달하기', `고른 물건을 쇼핑몰에서 사서 ${CHARITY}로 바로 보냅니다.`],
    buy: ['쇼핑몰에서 사기', '받는 주소만 단체 주소로 바꾸면 됩니다.'],
    proof: ['구매 인증하기', '샀다는 증거를 남겨 주십시오. 단체가 이 주문번호로 도착을 확인합니다.'],
  }[step]

  const proofOk = orderNo.trim().length >= 4 && !!shot

  return (
    <Page bg="paper">
      <DeptBar dept="hr" step="5/5" />
      <div className="gs-wrap">
        <button type="button" className="gs-back" onClick={back}>
          ‹ 뒤로
        </button>
        <header className="gs-head">
          <h1 className="gs-title">{head[0]}</h1>
          <p className="gs-desc">{head[1]}</p>
        </header>

        {step === 'pick' && (
          <>
            <ul className="gs-items">
              {ITEMS.map((it, i) => (
                <li key={it.name}>
                  <button type="button" className={`gs-item${i === pick ? ' on' : ''}`} onClick={() => setPick(i)}>
                    <b>{it.name}</b>
                    <span>약 {won(it.price)} / {it.unit}</span>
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
          </>
        )}

        {step === 'buy' && (
          <>
            <section className="gs-bill">
              <p className="gs-step-no">1. 단체 주소 복사</p>
              <p className="gs-address">{ADDRESS}</p>
              <Button full variant="outline" onClick={copyAddress}>주소 복사하기</Button>
            </section>
            <section className="gs-bill">
              <p className="gs-step-no">2. 쇼핑몰에서 {item.name} {qty}{item.unit} 사기</p>
              <p className="gs-note gs-note--top">배송지에 위 주소를 붙여 넣고 결제해 주십시오. 결제는 쇼핑몰에서 합니다.</p>
              <a className="gs-shop" href={shopUrl(item.name)} target="_blank" rel="noopener noreferrer">
                쇼핑몰에서 {item.name} 찾기 ↗
              </a>
            </section>
          </>
        )}

        {step === 'proof' && (
          <section className="gs-bill">
            <TextField label="주문번호" value={orderNo} onChange={setOrderNo} maxLength={40} placeholder="쇼핑몰 주문내역의 주문번호" />
            <label className="gs-upload">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) setShot(URL.createObjectURL(f))
                }}
              />
              {shot ? <img className="gs-shot" src={shot} alt="주문내역 캡처" /> : <span>+ 주문내역 캡처 올리기</span>}
            </label>
            <p className="gs-note">캡처는 서버에 올라가지 않고 이 화면에서만 보입니다.</p>
          </section>
        )}

        <p className="gs-mock">시연용 가상 단체·가상 주소입니다. 실제로 주문하지 마십시오.</p>
      </div>

      <BottomCTA>
        {step === 'pick' && <Button full onClick={() => go('buy')}>{item.name} {qty}{item.unit} 보내기</Button>}
        {step === 'buy' && <Button full onClick={() => go('proof')}>다 샀어요, 인증하러 가기</Button>}
        {step === 'proof' && (
          <Button full loading={loading} disabled={!proofOk} onClick={submit}>
            구매 인증 제출하기
          </Button>
        )}
      </BottomCTA>
    </Page>
  )
}
