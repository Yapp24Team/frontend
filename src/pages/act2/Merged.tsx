import { useEffect, useState } from 'react'
import { confettiBurst } from '../../components/motion/confetti'
import { Btn, Cta, Message, Notice, Pic, Scene, Txt, errMsg, toast, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { nicknameOf, openLink } from '../../lib/links'
import { markSeen } from '../../lib/mail'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setSanta } from '../../lib/session'
import { giftImage, giftName, type Exchange } from '../../lib/types'
import { appoint, useProgress } from '../act3/progress'
import './act2.css'

type View = { ex: Exchange; names: [string, string] }

/** UI-20 선물 완성 성공, UI-21 다른 선물 결과. 보낸 사람과 받은 친구가 같은 화면을 본다 */
export default function Merged({ token }: { token: string }) {
  const santa = getSanta()
  const id = santa?.id
  const [view, setView] = useState<View | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tries, setTries] = useState(0)
  usePreload('bg/market.webp', 'bg/cottage.webp', 'card/appointment.webp', 'gif/certificate.gif', 'gif/stamp.gif')

  useEffect(() => {
    let alive = true
    api
      .getExchange(token)
      .then(async (ex) => {
        const names = await Promise.all([nicknameOf(ex.fromSanta), ex.toSanta ? nicknameOf(ex.toSanta) : ''])
        if (!alive) return
        markSeen([token])
        setView({ ex, names: [names[0], names[1]] })
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [token, tries])

  const ex = view?.ex
  const sender = !!id && ex?.fromSanta.id === id
  const member = sender || (!!id && ex?.toSanta?.id === id)
  const matched = !!ex?.toGift && ex.fromGift.type === ex.toGift.type
  useProgress(member ? paths.merged(token) : null)

  useEffect(() => {
    if (!matched) return
    const t = window.setTimeout(confettiBurst, 1150)
    return () => window.clearTimeout(t)
  }, [matched])

  if (!view || !ex)
    return failed ? (
      <Message
        title="선물을 찾지 못했어요"
        sub="잠시 후 다시 시도해 주세요."
        action="다시 시도"
        onAction={() => {
          setFailed(false)
          setTries((n) => n + 1)
        }}
      />
    ) : (
      <Message wait title="두 반쪽을 맞춰보는 중" />
    )

  if (!ex.toGift)
    return <Message title="아직 반쪽이 도착하지 않았어요" sub="친구가 선물을 뽑으면 완성돼요." action="링크 다시 보내기" onAction={() => navigate(paths.sent(token), true)} />

  // 내 반쪽을 왼쪽에 둔다
  const flip = member && !sender
  const [left, right] = flip ? [ex.toGift.type, ex.fromGift.type] : [ex.fromGift.type, ex.toGift.type]
  const [leftName, rightName] = flip ? [view.names[1], view.names[0]] : view.names

  const run = (work: () => Promise<string>) => async () => {
    setBusy(true)
    try {
      navigate(await work())
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }
  const promote = run(async () => {
    const s = await appoint(id!)
    setSanta({ ...s, promoted: true })
    return paths.promotion
  })
  const sendAgain = run(async () => paths.sent(await openLink(santa!, left)))

  // 남의 결과를 링크로 열어 본 사람
  const join = (
    <Cta>
      <Btn onClick={() => navigate(paths.story)} enter>
        나도 산타 지원하기
      </Btn>
    </Cta>
  )

  if (matched && busy) return <Message title="정식 산타로 임명하는 중" once="certificate" />

  if (matched)
    return (
      <Scene kind="gift" bg="market" mail={member}>
        <Notice>MISSION CLEAR!</Notice>
        <div className="a2-sum">
          <figure className="from-left">
            <Pic src={giftImage(left, flip ? 'right' : 'half', token)} alt={giftName(left)} w={130} h={120} />
            <figcaption>{leftName}</figcaption>
          </figure>
          <b>+</b>
          <figure className="from-right">
            <Pic src={giftImage(right, flip ? 'half' : 'right', token)} alt={giftName(right)} w={130} h={120} />
            <figcaption>{rightName}</figcaption>
          </figure>
        </div>
        <Pic src={giftImage(left, 'pair', token)} alt="완성된 선물 한 쌍" w={236} h={180} mt={25} className="is-pop a2-pair" />
        <Txt as="h1" size={27} mt={11} tone="plum">
          너네 둘은 운명이다!
        </Txt>
        <Txt size={14} mt={13} tone="plum">
          서로의 산타가 되었습니다.
        </Txt>
        {member ? (
          <Cta>
            <Btn onClick={promote} enter>
              정식 산타 임명장 받기
            </Btn>
          </Cta>
        ) : (
          join
        )}
      </Scene>
    )

  return (
    <Scene kind="gift" bg="cottage" mail={member}>
      <Notice>KEEP GIFTING!</Notice>
      <div className="a2-sum a2-sum--miss">
        <figure className="from-left">
          <Pic src={giftImage(left, flip ? 'right' : 'half', token)} alt={giftName(left)} w={140} h={130} />
        </figure>
        <b>≠</b>
        <figure className="from-right">
          <Pic src={giftImage(right, flip ? 'half' : 'right', token)} alt={giftName(right)} w={140} h={130} />
        </figure>
      </div>
      <Txt as="h1" size={27} mt={35} tone="plum">
        아직 반쪽이 부족해요
      </Txt>
      <Txt size={14} mt={5} tone="plum">
        다른 친구에게도 선물을 보내보세요.
      </Txt>
      {member ? (
        <Cta>
          <Btn onClick={sendAgain} busy={busy} enter>
            {busy ? '링크 만드는 중...' : '다른 친구에게 보내기'}
          </Btn>
          <Btn kind="line" onClick={() => navigate(paths.donate)}>
            후원하기
          </Btn>
        </Cta>
      ) : (
        join
      )}
    </Scene>
  )
}
