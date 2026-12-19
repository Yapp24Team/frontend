import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setGift, setLastToken } from '../../lib/session'
import { GIFTS, giftImage } from '../../lib/types'
import { GiftGacha } from '../../components/motion'
import { BottomCTA, Button, Choice, DeptBar, Page, TextField, toast } from '../../components/ui'
import { Head, MESSAGE_EXAMPLES, Pop, Wait, errMsg } from './shared'
import { LetterPreview } from './send/GiftGrid'
import './send/send.css'
import { useProgress } from '../act3/progress'

const REASONS = ['연애 공백 3년 이상', '크리스마스 계획 없음 확인', '단톡방 커플 사진에 반응 없음']

export default function GiftPage() {
  const santa = getSanta()
  useProgress(santa ? paths.send : null)
  const type = santa?.giftType ?? null
  const drawKey = `drawn-${santa?.id ?? 0}`
  const [drawn, setDrawn] = useState(() => sessionStorage.getItem(drawKey) === '1')
  const onDrawn = useCallback(() => {
    sessionStorage.setItem(drawKey, '1')
    setDrawn(true)
  }, [drawKey])
  const [message, setMessage] = useState('')
  const [friend, setFriend] = useState('')
  const [reason, setReason] = useState(REASONS[1])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!santa) navigate(paths.recruit, true)
  }, [santa])

  if (!santa) return null

  const text = message.trim()
  const friendReady = drawn && !!type && !!text && !!friend.trim()

  const sendFriend = async () => {
    if (!type) return toast('반쪽을 먼저 뽑아 주십시오.')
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
        <DeptBar />
        <Wait message="인사팀이 통지서를 작성 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <DeptBar />
      <div className="a2-body">
        {!drawn ? (
          <GiftGacha type={type!} label="면접 답변으로 정해진 당신의 반쪽" onDone={onDrawn} />
        ) : (
          <>
            <Head eyebrow="STEP 3. 반쪽 보내기" mood="wink" title="당신의 반쪽" />
            <Pop>
              <div className="sd-mine">
                <img src={giftImage(type!, 'half')} alt="" />
                <div>
                  <b>{GIFTS.find((g) => g.type === type)?.name ?? ''}</b>
                  <p>면접 답변이 같은 친구와 짝이 맞습니다</p>
                </div>
              </div>
            </Pop>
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
          </>
        )}
      </div>

      {drawn ? (
      <BottomCTA>
        <Button full color="red" onClick={sendFriend} disabled={!friendReady}>
          제보 통지서 발송
        </Button>
      </BottomCTA>
      ) : null}
    </Page>
  )
}
