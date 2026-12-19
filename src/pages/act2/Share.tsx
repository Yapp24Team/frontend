import { useEffect, useState } from 'react'
import { Ani, Btn, Cta, GiftPic, Message, Notice, Scene, Txt, toast, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { withObject } from '../../lib/links'
import { navigate, shareUrl } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken } from '../../lib/session'
import { shareOrCopy } from '../../lib/share'
import { giftName, type Exchange, giftImage } from '../../lib/types'
import { useProgress } from '../act3/progress'
import './act2.css'

/** UI-18 친구에게 공유. 친구가 뽑을 때까지 5초마다 확인하고, 끝나면 결과 화면으로 넘어간다 */
export default function Share({ token }: { token: string }) {
  const santa = getSanta()
  const id = santa?.id
  const [ex, setEx] = useState<Exchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useProgress(id ? paths.sent(token) : null)
  usePreload('bg/market.webp', 'bg/cottage.webp')

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const e = await api.getExchange(token)
        if (!alive) return
        if (e.fromSanta.id !== id) return navigate(paths.shareLink(token), true)
        setEx(e)
        if (!e.completed) return
        alive = false
        setLastToken(token)
        toast('친구의 반쪽이 도착했어요!')
        navigate(paths.merged(token), true)
      } catch {
        if (alive) setFailed(true)
      }
    }
    void load()
    const t = window.setInterval(() => alive && void load(), 5000)
    return () => {
      alive = false
      window.clearInterval(t)
    }
  }, [token, id, tries])

  if (!ex || !santa)
    return failed ? (
      <Message
        title="선물을 불러오지 못했어요"
        sub="잠시 후 다시 시도해 주세요."
        action="다시 시도"
        onAction={() => {
          setFailed(false)
          setTries((n) => n + 1)
        }}
      />
    ) : (
      <Message wait title="선물을 포장하는 중" />
    )

  const type = ex.fromGift.type
  const line = `내 ${withObject(giftName(type))} 완성해줘!`
  return (
    <Scene kind="gift" bg="snowpath" mail>
      <Notice>친구에게 선물 보내기</Notice>
      <section className="a2-card">
        <Ani name="logo" alt="솔로의 조건" w={226} h={75} />
        {type.startsWith('art-') ? (
          <div className="wrapped-gift">
            <img src="/pixel/prop/gift.webp" alt="포장된 선물" />
            <img src={giftImage(type)} alt="반쪽 선물 태그" />
          </div>
        ) : (
          <GiftPic type={type} move="sway" w={180} h={157} mt={25} />
        )}
        <Txt as="h1" size={19} mt={23} tone="plum">
          {line}
        </Txt>
        <Txt size={13} mt={9} tone="accent">
          FROM. {santa.nickname}
        </Txt>
      </section>
      <Cta>
        <Btn onClick={() => void shareOrCopy(`${santa.nickname}님이 반쪽 선물을 보냈어요. ${line}`, shareUrl(token, type))} enter>
          링크 공유하기
        </Btn>
        <Btn kind="line" onClick={() => navigate(paths.donate)}>
          후원하기
        </Btn>
      </Cta>
    </Scene>
  )
}
