import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import type { GiftType } from '../../lib/types'
import { BottomCTA, Button, DeptBar, Page, TextField, toast } from '../../components/ui'
import { GiftPicker, Head, MESSAGE_EXAMPLES, Pop, Wait, errMsg } from './shared'

export default function Reply({ token }: { token: string }) {
  const santa = getSanta()
  const [type, setType] = useState<GiftType | null>(null)
  const [message, setMessage] = useState('')
  const [tip, setTip] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!santa) {
      setPendingToken(token)
      navigate(paths.home, true)
    }
  }, [santa, token])

  if (!santa) return null

  const submit = async () => {
    if (!type) return toast('답례할 반쪽 선물을 골라 주십시오.')
    if (!message.trim()) return toast('한마디를 적어 주십시오.')
    setBusy(true)
    try {
      const gift = await api.createGift(santa.id, type, message.trim())
      await api.reply(token, { santaId: santa.id, giftId: gift.id, counterTip: tip.trim() || undefined })
      setPendingToken(null)
      setLastToken(token)
      navigate(paths.merged(token), true)
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  if (busy) {
    return (
      <Page bg="snow">
        <DeptBar dept="post" step="3/5" />
        <Wait message="두 반쪽을 하나로 엮는 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <DeptBar dept="post" step="3/5" />
      <div className="a2-body">
        <Head eyebrow="북극 우체국 답례 접수" mood="happy" title="나의 반쪽으로 답례해 주십시오" sub="반쪽 선물을 고르고 한마디를 남겨 주십시오. 맞제보 한 줄은 선택입니다. 우체국은 분실물에 한해서만 책임집니다." />
        <GiftPicker value={type} onChange={setType} />
        <Pop i={4}>
          <div className="a2-stack">
            <TextField label="받는 사람에게 한마디" value={message} onChange={setMessage} maxLength={50} placeholder="예: 너도 손 시렵지?" multiline />
            <div className="a2-chips">
              {MESSAGE_EXAMPLES.map((ex) => (
                <button key={ex} type="button" className="a2-chip" onClick={() => setMessage(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </Pop>
        <Pop i={5}>
          <TextField label="맞제보 한 줄 (선택)" value={tip} onChange={setTip} maxLength={50} placeholder="예: 이 사람도 올해 약속이 없음" multiline />
        </Pop>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={submit} disabled={!type || !message.trim()}>
          답례하고 선물 완성하기
        </Button>
      </BottomCTA>
    </Page>
  )
}
