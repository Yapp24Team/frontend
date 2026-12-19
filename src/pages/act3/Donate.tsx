import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../../lib/api'
import { getSanta, setSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { Page, Button, BottomCTA, TextField, toast } from '../../components/ui'
import { Stamp } from '../../components/motion'
import { SantaMascot, DonationIcon } from '../../components/art'
import { Pop, Squish, Float, CountUp } from './fx'
import './Donate.css'

type Item = { name: string; price: number }

const ITEMS: Item[] = [
  { name: '츄파춥스 1개', price: 100 },
  { name: '붕어빵 1마리', price: 500 },
  { name: '핫팩 1개', price: 1000 },
  { name: '수면양말 한 켤레 (반쪽 아님)', price: 3000 },
  { name: '털장갑 한 켤레', price: 5000 },
  { name: '목도리 1개', price: 10000 },
]

export default function Donate() {
  const santa = getSanta()
  const [selected, setSelected] = useState<string | null>('핫팩 1개')
  const [custom, setCustom] = useState('')
  const [sheet, setSheet] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!santa) navigate('/', true)
  }, [santa])

  if (!santa) return null

  const customAmount = Number(custom.replace(/[^0-9]/g, '')) || 0
  const picked = ITEMS.find((i) => i.name === selected)
  const isCustom = selected === 'custom'
  const amount = isCustom ? customAmount : (picked?.price ?? 0)
  const itemName = isCustom ? '직접 입력' : (picked?.name ?? '')
  const valid = amount >= 100

  const pay = async () => {
    setLoading(true)
    try {
      const res = await api.donate(santa.id, itemName, amount)
      setSanta(res.santa)
      try {
        localStorage.setItem('statue', JSON.stringify(res.statue))
      } catch {
        // 저장 실패해도 진행
      }
      navigate('/promotion')
    } catch (e) {
      toast(e instanceof Error ? e.message : '결제에 실패했습니다.')
      setLoading(false)
    }
  }

  return (
    <Page bg="paper">
      <div className="donate-wrap">
        <Pop>
          <section className="donate-notice">
            <p className="donate-notice-tag">인사팀 공지</p>
            <p className="donate-notice-body">임시 산타의 정식 채용 조건: 배달 실적 1건 이상</p>
            <div className="donate-notice-stamp">
              <Stamp text="공지" color="red" delay={0.5} />
            </div>
          </section>
        </Pop>

        <header className="donate-head">
          <Pop>
            <Float>
              <SantaMascot size={104} mood={valid ? 'happy' : 'idle'} />
            </Float>
          </Pop>
          <Pop delay={0.08}>
            <p className="donate-tag">배달 실적 채우기</p>
            <h1 className="donate-title">선물 받을 사람이 없는 사람에게</h1>
            <p className="donate-desc">올해 크리스마스에 선물 받을 사람이 없는 사람에게 온전한 선물을 배달합니다.</p>
          </Pop>
        </header>

        <ul className="donate-list">
          {ITEMS.map((it, i) => (
            <li key={it.name}>
              <Pop delay={0.2 + i * 0.06}>
                <Squish
                  className={`donate-card ${selected === it.name ? 'on' : ''}`}
                  ariaPressed={selected === it.name}
                  onClick={() => setSelected(it.name)}
                >
                  <span className="donate-card-icon">
                    <DonationIcon size={44} item={it.name} />
                  </span>
                  <span className="donate-card-name">{it.name}</span>
                  {it.price === 1000 && <span className="donate-rec">추천</span>}
                  <span className="donate-card-price">{it.price.toLocaleString()}원</span>
                </Squish>
              </Pop>
            </li>
          ))}
        </ul>

        <Pop delay={0.6}>
          <div className={`donate-custom ${isCustom ? 'on' : ''}`}>
            <TextField
              label="직접 입력 (100원 이상)"
              value={custom}
              onChange={(v) => {
                setCustom(v.replace(/[^0-9]/g, ''))
                setSelected('custom')
              }}
              maxLength={9}
              placeholder="금액을 입력해 주세요"
            />
          </div>
        </Pop>

        <p className="donate-mock">해커톤 시연용 모의 결제입니다. 실제 결제는 이루어지지 않습니다.</p>
      </div>

      <BottomCTA>
        <Button full disabled={!valid} onClick={() => setSheet(true)}>
          {valid
            ? `${amount.toLocaleString()}원 배달하기`
            : isCustom && customAmount > 0
              ? '100원 이상 입력해 주세요'
              : '품목을 선택해 주세요'}
        </Button>
      </BottomCTA>

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div
              className="donate-dim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => !loading && setSheet(false)}
            />
            <motion.div
              className="donate-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="donate-sheet-mascot">
                <SantaMascot size={72} mood={loading ? 'shock' : 'wink'} />
              </div>
              <p className="donate-sheet-tag">모의 결제 확인</p>
              <p className="donate-sheet-item">{itemName}</p>
              <p className="donate-sheet-amt">
                <CountUp value={amount} suffix="원" />
              </p>
              <p className="donate-mock">해커톤 시연용 모의 결제입니다. 실제 결제는 이루어지지 않습니다.</p>
              <div className="donate-sheet-actions">
                <Button full variant="outline" disabled={loading} onClick={() => setSheet(false)}>
                  취소
                </Button>
                <Button full loading={loading} onClick={pay}>
                  모의 결제하기
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Page>
  )
}
