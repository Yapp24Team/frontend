import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setGift, setLastToken } from '../../lib/session'
import type { GiftType } from '../../lib/types'
import { BottomCTA, Button, Choice, DeptBar, Page, TextField, toast } from '../../components/ui'
import { Head, MESSAGE_EXAMPLES, Pop, Wait, errMsg } from './shared'
import { GiftGrid, LetterPreview } from './send/GiftGrid'
import './send/send.css'
import { useProgress } from '../act3/progress'

const REASONS = ['연애 공백 3년 이상', '크리스마스 계획 없음 확인', '단톡방 커플 사진에 반응 없음']

export default function GiftPage() {
  const santa = getSanta()
  useProgress(santa ? paths.send : null)
  const [type, setType] = useState<GiftType | null>(null)
  const [message, setMessage] = useState('')
  const [friend, setFriend] = useState('')
  const [reason, setReason] = useState(REASONS[1])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!santa) navigate(paths.recruit, true)
  }, [santa])

  if (!santa) return null

  const text = message.trim()
  const friendReady = !!type && !!text && !!friend.trim()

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
      navigate(paths.sent(ex.token), true)
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  if (busy) {
    return (
      <Page bg="snow">
        <DeptBar dept="hr" step="3/5" />
        <Wait message="인사팀이 통지서를 작성 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <DeptBar dept="hr" step="3/5" />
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
              to={friend.trim() || '솔로 친구'}
              message={message}
              from={santa.codename}
              type={type}
            />
          </div>
        </Pop>

        <Pop i={6}>
          <TextField label="친구 별명" value={friend} onChange={setFriend} maxLength={12} placeholder="예: 민수" />
        </Pop>
        <Pop i={8}>
          <div className="a2-group">
            <span className="a2-label">제보 사유 (증빙 자료 불필요)</span>
            <Choice options={REASONS} value={reason} onChange={setReason} />
          </div>
        </Pop>
      </div>

      <BottomCTA>
        <Button full color="red" onClick={sendFriend} disabled={!friendReady}>
          제보 통지서 발송
        </Button>
      </BottomCTA>
    </Page>
  )
}
