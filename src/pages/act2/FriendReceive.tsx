import { useEffect, useState } from 'react'
import { Btn, Cta, Message, Notice, Pic, Scene, Txt, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { nicknameOf } from '../../lib/links'
import { giftTypeFromUrl, navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import { giftImage, giftName, type Exchange } from '../../lib/types'
import './act2.css'

/** UI-19 친구 링크 진입 */
export default function FriendReceive({ token }: { token: string }) {
  const [ex, setEx] = useState<Exchange | null>(null)
  const [from, setFrom] = useState('')
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  usePreload('bg/bedroom.webp', 'gif/santa-thermo.gif')

  useEffect(() => {
    api.openExchange(token, getSanta()?.id).catch(() => {})
  }, [token])

  useEffect(() => {
    let alive = true
    const santa = getSanta()
    api
      .getExchange(token)
      .then(async (e) => {
        if (!alive) return
        if (santa && e.fromSanta.id === santa.id) {
          setLastToken(token)
          return navigate(paths.sent(token), true)
        }
        if (e.completed) return navigate(paths.merged(token), true)
        if (santa) return navigate(paths.open(token), true)
        const name = await nicknameOf(e.fromSanta)
        if (!alive) return
        setFrom(name)
        setEx(e)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [token, tries])

  if (!ex && failed)
    return (
      <Message
        title="선물을 찾지 못했어요"
        sub="링크가 잘못되었거나 만료되었을 수 있어요."
        action="다시 시도"
        onAction={() => {
          setFailed(false)
          setTries((n) => n + 1)
        }}
      />
    )

  // 링크에 선물 종류가 적혀 있으면 서버를 기다리지 않고 그림부터 보여준다
  const type = ex?.fromGift.type ?? giftTypeFromUrl()
  if (!type) return <Message wait title="선물이 도착하는 중" />

  const apply = () => {
    setPendingToken(token)
    navigate(paths.story)
  }

  return (
    <Scene kind="gift" bg="snowpath" back={false}>
      <Notice>친구에게서 온 선물</Notice>
      <Pic src={giftImage(type)} alt={giftName(type)} w={226} h={212} mt={164} className="is-pop" />
      <Txt as="h1" size={27} mt={43} tone="plum">
        {`${from ? `${from}님이` : '친구가'}\n반쪽 선물을 보냈어요`}
      </Txt>
      <Txt size={14} mt={13} tone="plum">
        면접을 보고 선물을 뽑아 완성해 보세요.
      </Txt>
      <Cta>
        <Btn onClick={apply} disabled={!ex} enter>
          나도 산타 지원하기
        </Btn>
      </Cta>
    </Scene>
  )
}
