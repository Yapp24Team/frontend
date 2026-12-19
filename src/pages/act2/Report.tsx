import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { getGift, getSanta, setLastToken } from '../../lib/session'
import { BottomCTA, Button, Choice, Page, TextField, toast } from '../../components/ui'
import { Head, Pop, Wait, errMsg } from './shared'

const REASONS = ['연애 공백 3년 이상', '크리스마스 계획 없음 확인', '단톡방 커플 사진에 반응 없음']

export default function Report() {
  const santa = getSanta()
  const gift = getGift()
  const [friend, setFriend] = useState('')
  const [tip, setTip] = useState('')
  const [reason, setReason] = useState(REASONS[1])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!santa) navigate('/', true)
    else if (!gift) navigate('/gift', true)
  }, [santa, gift])

  if (!santa || !gift) return null

  const submit = async () => {
    if (!friend.trim() || !tip.trim()) return toast('친구 별명과 제보 내용을 적어 주십시오.')
    setBusy(true)
    try {
      const ex = await api.createExchange({
        santaId: santa.id,
        giftId: gift.id,
        friendName: friend.trim(),
        tip: tip.trim(),
        reason,
      })
      setLastToken(ex.token)
      navigate(`/share/${ex.token}`)
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  if (busy) {
    return (
      <Page bg="snow">
        <Wait message="인사팀이 통지서를 작성 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <div className="a2-body">
        <Head
          eyebrow="STEP 3. 솔로 제보"
          mood="wink"
          title="솔로 친구를 제보해 주십시오"
          sub="제보 내용은 인사팀이 공문으로 바꿔 전달합니다. 원문은 친구에게 그대로 보이지 않습니다."
        />
        <Pop i={1}>
          <TextField label="친구 별명" value={friend} onChange={setFriend} maxLength={12} placeholder="예: 민수" />
        </Pop>
        <Pop i={2}>
        <TextField
          label="제보 한 줄"
          value={tip}
          onChange={setTip}
          maxLength={50}
          placeholder="예: 작년 크리스마스에 케이크 한 판을 혼자 다 먹음"
          multiline
        />
        </Pop>
        <Pop i={3}>
          <div className="a2-group">
            <span className="a2-label">제보 사유 (증빙 자료 불필요)</span>
            <Choice options={REASONS} value={reason} onChange={setReason} />
          </div>
        </Pop>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={submit} disabled={!friend.trim() || !tip.trim()}>
          제보 통지서 발송하기
        </Button>
      </BottomCTA>
    </Page>
  )
}
