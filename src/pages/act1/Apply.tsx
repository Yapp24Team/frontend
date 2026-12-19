import { useState } from 'react'
import { Btn, Cta, Scene, Txt, errMsg, toast } from '../../components/scene'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken, setSanta } from '../../lib/session'
import Interviewer from './Interviewer'
import './act1.css'

export default function Apply() {
  const [nickname, setNickname] = useState('')
  const [busy, setBusy] = useState(false)
  const start = async () => {
    if (!nickname.trim()) return toast('닉네임을 입력해 주세요.')
    setBusy(true)
    try {
      const token = getPendingToken()
      const santa = await api.createSanta(nickname.trim(), token ?? undefined)
      setSanta(santa)
      navigate(token ? paths.open(token) : paths.draw, true)
    } catch (error) {
      toast(errMsg(error))
      setBusy(false)
    }
  }

  return (
    <Scene className="iv iv--name">
      <Office talk="이름" />
      <section className="iv-sheet">
        <Txt size={19} tone="accent">
          SANTA WORKSHOP
        </Txt>
        <Txt as="h1" size={26} mt={18}>
          이름을 알려주세요!
        </Txt>
        <Txt size={15} mt={15} tone="muted">
          친구에게 보여줄 산타 이름이에요.
        </Txt>
        <input
          className="iv-name"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={10}
          placeholder="닉네임 입력"
          aria-label="닉네임"
          enterKeyHint="go"
        />
        <Cta>
          <Btn onClick={start} busy={busy} enter>
            {getPendingToken() ? '선물 받으러 가기' : '선물 만들러 가기'}
          </Btn>
        </Cta>
      </section>
    </Scene>
  )
}

/** 면접실 */
function Office({ talk }: { talk: string }) {
  return (
    <div className="iv-stage">
      <img className="iv-office" src="/pixel/bg/interview.webp" alt="" draggable={false} />
      <Interviewer talk={talk} />
    </div>
  )
}
