import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { getSanta, setGift, setLastToken } from '../../lib/session'
import type { GiftType } from '../../lib/types'
import { BottomCTA, Button, Choice, DeptBar, Page, TextField, toast } from '../../components/ui'
import { Head, MESSAGE_EXAMPLES, Pop, Wait, errMsg } from './shared'
import { GiftGrid, LetterPreview } from './send/GiftGrid'
import { PostOffice } from './send/PostOffice'
import './send/send.css'
import { useProgress } from '../act3/progress'

const REASONS = ['연애 공백 3년 이상', '크리스마스 계획 없음 확인', '단톡방 커플 사진에 반응 없음']

type Tab = 'friend' | 'post'

export default function GiftPage() {
  const santa = getSanta()
  useProgress(santa ? '/gift' : null)
  const [type, setType] = useState<GiftType | null>(null)
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState<Tab>('friend')
  const [friend, setFriend] = useState('')
  const [reason, setReason] = useState(REASONS[1])
  const [busy, setBusy] = useState(false)
  const [office, setOffice] = useState(false)

  useEffect(() => {
    if (!santa) navigate('/', true)
  }, [santa])

  if (!santa) return null

  const text = message.trim()
  const friendReady = !!type && !!text && !!friend.trim()
  const postReady = !!type && !!text

  const sendFriend = async () => {
    if (!type) return toast('반쪽 선물을 하나 골라 주십시오.')
    if (!text) return toast('받는 사람에게 남길 한마디를 적어 주십시오.')
    if (!friend.trim()) return toast('친구 별명을 적어 주십시오.')
    setBusy(true)
    try {
      const ex = await api.createExchange({
        santaId: santa.id,
        type,
        message: text,
        friendName: friend.trim(),
        reason,
      })
      setGift(ex.fromGift)
      setLastToken(ex.token)
      navigate(`/share/${ex.token}`)
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  const startPost = () => {
    if (!type) return toast('반쪽 선물을 하나 골라 주십시오.')
    if (!text) return toast('받는 사람에게 남길 한마디를 적어 주십시오.')
    setOffice(true)
  }

  if (busy) {
    return (
      <Page bg="snow">
        <DeptBar dept="post" step="3/5" />
        <Wait message="인사팀이 통지서를 작성 중입니다" />
      </Page>
    )
  }

  if (office && type) {
    return (
      <PostOffice
        type={type}
        task={async () => {
          const ex = await api.createExchange({ santaId: santa.id, type, message: text })
          setGift(ex.fromGift)
          setLastToken(ex.token)
          return api.hq(ex.token)
        }}
        onDone={(ex) => {
          setLastToken(ex.token)
          navigate(`/merged/${ex.token}`)
        }}
        onError={(e) => {
          toast(errMsg(e))
          setOffice(false)
        }}
      />
    )
  }

  return (
    <Page bg="snow">
      <DeptBar dept="post" step="3/5" />
      <div className="a2-body">
        <Head
          eyebrow="STEP 3. 반쪽 보내기"
          mood="wink"
          title="보낼 반쪽 선물을 골라 주십시오"
          sub="여덟 가지 중 하나를 고르고 한마디를 남겨 주십시오. 남은 반쪽은 산타가 책임지고 처리합니다."
        />

        <GiftGrid value={type} onChange={setType} />
        <Pop i={4}>
          <div className="a2-stack">
            <TextField
              label="받는 사람에게 한마디"
              value={message}
              onChange={setMessage}
              maxLength={50}
              placeholder="예: 너도 손 시렵지?"
            />
            <div className="a2-chips">
              {MESSAGE_EXAMPLES.map((ex) => (
                <button key={ex} type="button" className="a2-chip" onClick={() => setMessage(ex)}>
                  {ex}
                </button>
              ))}
            </div>
            <LetterPreview
              to={tab === 'friend' && friend.trim() ? friend.trim() : '익명의 산타'}
              message={message}
              from={santa.codename}
              type={type}
            />
          </div>
        </Pop>

        <Pop i={5}>
          <div className="sd-tabs" role="tablist" aria-label="보내는 방법">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'friend'}
              className="sd-tab"
              data-on={tab === 'friend'}
              onClick={() => setTab('friend')}
            >
              솔로 친구 제보
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'post'}
              className="sd-tab"
              data-on={tab === 'post'}
              data-post="true"
              onClick={() => setTab('post')}
            >
              북극 우체국에 맡기기
            </button>
          </div>
        </Pop>

        {tab === 'friend' ? (
          <>
            <Pop i={6}>
              <TextField label="친구 별명" value={friend} onChange={setFriend} maxLength={12} placeholder="예: 민수" />
            </Pop>
            <Pop i={8}>
              <div className="a2-group">
                <span className="a2-label">제보 사유 (증빙 자료 불필요)</span>
                <Choice options={REASONS} value={reason} onChange={setReason} />
              </div>
            </Pop>
          </>
        ) : (
          <Pop i={6}>
            <p className="sd-post-intro">
              친구가 없어도 괜찮습니다. 북극 우체국에는 오늘 밤 반쪽만 들고 온 산타들이 줄 서 있습니다.
            </p>
            <p className="sd-post-note">당신의 반쪽도 누군가에게 배달됩니다</p>
          </Pop>
        )}
      </div>

      <BottomCTA>
        {tab === 'friend' ? (
          <Button full color="red" onClick={sendFriend} disabled={!friendReady}>
            제보 통지서 발송
          </Button>
        ) : (
          <Button full color="green" onClick={startPost} disabled={!postReady}>
            우체국 창구에 접수
          </Button>
        )}
      </BottomCTA>
    </Page>
  )
}
