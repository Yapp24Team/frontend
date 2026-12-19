import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { getSanta, setGift, setLastToken, getGift } from '../../lib/session'
import type { Gift, GiftType } from '../../lib/types'
import { BottomCTA, Button, Page, TextField, toast } from '../../components/ui'
import { confettiBurst } from '../../components/motion'
import { GiftCard, GiftPicker, Head, MESSAGE_EXAMPLES, Pop, Wait, errMsg } from './shared'

export default function GiftPage() {
  const santa = getSanta()
  const [type, setType] = useState<GiftType | null>(null)
  const [message, setMessage] = useState('')
  const [gift, setGiftState] = useState<Gift | null>(null)
  const [busy, setBusy] = useState(false)
  const [hqBusy, setHqBusy] = useState(false)

  useEffect(() => {
    if (!santa) navigate('/', true)
  }, [santa])

  if (!santa) return null

  const make = async () => {
    const text = message.trim()
    if (!type) return toast('반쪽 선물을 하나 골라 주십시오.')
    if (!text) return toast('받는 사람에게 남길 한마디를 적어 주십시오.')
    setBusy(true)
    try {
      const g = await api.createGift(santa.id, type, text)
      setGift(g)
      setGiftState(g)
      confettiBurst()
    } catch (e) {
      toast(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const goHq = async () => {
    const g = gift ?? getGift()
    if (!g) return
    setHqBusy(true)
    try {
      const ex = await api.createExchange({ santaId: santa.id, giftId: g.id })
      const done = await api.hq(ex.token)
      setLastToken(done.token)
      navigate(`/merged/${done.token}`)
    } catch (e) {
      toast(errMsg(e))
      setHqBusy(false)
    }
  }

  if (hqBusy) {
    return (
      <Page bg="snow">
        <Wait message="산타 본부가 어울리는 반쪽을 찾는 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <div className="a2-body">
        <Head
          eyebrow="STEP 2. 반쪽 접수"
          mood={gift ? 'happy' : 'wink'}
          title={gift ? '반쪽 선물이 접수되었습니다' : '보낼 반쪽 선물을 골라 주십시오'}
          sub={gift ? '이 반쪽이 솔로 친구의 반쪽과 만나 하나의 선물이 됩니다. 카드를 눌러 보십시오. 쫀득합니다.' : '네 가지 중 하나를 고르고 한마디를 남겨 주십시오. 남은 반쪽은 산타가 책임지고 처리합니다.'}
        />

        {gift ? (
          <GiftCard gift={gift} owner={`제공: ${santa.codename}`} />
        ) : (
          <>
            <GiftPicker value={type} onChange={setType} />
            <Pop i={4}>
              <div className="a2-stack">
                <TextField
                  label="받는 사람에게 한마디"
                  value={message}
                  onChange={setMessage}
                  maxLength={50}
                  placeholder="예: 너도 손 시렵지?"
                  multiline
                />
                <div className="a2-chips">
                  {MESSAGE_EXAMPLES.map((ex) => (
                    <button key={ex} type="button" className="a2-chip" onClick={() => setMessage(ex)}>
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </Pop>
          </>
        )}
      </div>

      <BottomCTA>
        <div className="a2-cta">
          {gift ? (
            <>
              <Button full color="red" onClick={() => navigate('/report')}>
                솔로 친구 제보하기
              </Button>
              <Button full variant="outline" color="green" onClick={goHq}>
                친구가 없다면 산타 본부와 교환
              </Button>
            </>
          ) : (
            <Button full color="red" onClick={make} loading={busy} disabled={!type || !message.trim()}>
              {busy ? '인사팀이 접수 중입니다' : '이 반쪽으로 접수하기'}
            </Button>
          )}
        </div>
      </BottomCTA>
    </Page>
  )
}
