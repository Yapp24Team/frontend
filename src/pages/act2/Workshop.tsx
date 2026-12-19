import { useEffect, useState } from 'react'
import { Btn, Cta, Message, Notice, Pic, Scene, Txt, errMsg, toast } from '../../components/scene'
import { api } from '../../lib/api'
import { openLink } from '../../lib/links'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { giftImage } from '../../lib/types'
import { useProgress } from '../act3/progress'
import './act2.css'

export default function Workshop({ artId }: { artId?: string }) {
  const santa = getSanta()
  const id = santa?.id
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [state, setState] = useState<'pending' | 'ready' | 'failed'>('pending')
  useProgress(id ? (artId ? paths.art(artId) : paths.draw) : null)

  useEffect(() => {
    if (!id) return navigate(paths.interview, true)
    if (!artId) return
    if (!artId.startsWith(`art-${id}-`) || !/^art-\d+-[a-f0-9-]{36}$/.test(artId)) return navigate(paths.draw, true)
    let alive = true
    let timer: number
    const poll = async () => {
      try {
        const { status } = await api.artStatus(artId)
        if (!alive) return
        if (status === 'pending') timer = window.setTimeout(poll, 2000)
        else setState(status)
      } catch {
        if (alive) setState('failed')
      }
    }
    void poll()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [artId, id])

  if (!santa) return null
  const submit = async () => {
    setBusy(true)
    try {
      if (artId) {
        const token = await openLink(santa, artId as `art-${string}`)
        navigate(paths.sent(token))
      } else {
        const art = await api.createArt(santa.id, prompt.trim())
        navigate(paths.art(art.type))
      }
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  if (artId && state === 'failed')
    return <Message title="그림을 불러오지 못했어요" sub="생성에 실패했거나 연결이 끊겼어요." action="공방으로 돌아가기" onAction={() => navigate(paths.draw, true)} />

  const waiting = !!artId && state === 'pending'
  return (
    <Scene kind="gift" bg="giftroom" mail>
      <Notice>산타의 선물 공방</Notice>
      <section className="a2-card workshop">
        <Pic src={artId && !waiting ? giftImage(artId as `art-${string}`) : '/pixel/prop/gift.webp'}
          alt={artId && !waiting ? '내가 만든 선물의 왼쪽 반쪽' : '리본으로 포장한 선물 상자'}
          w={190} h={180} className={waiting ? 'is-shake' : 'is-pop'} />
        <Txt as="h1" size={21} mt={14} tone="plum">
          {waiting ? '픽셀 선물을 그리는 중' : artId ? '내 반쪽이 완성됐어요!' : '어떤 선물을 만들까요?'}
        </Txt>
        {!artId && <input className="iv-name" aria-label="만들고 싶은 선물" placeholder="예) 빨간 목도리를 한 눈사람"
          value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={80} disabled={busy} />}
        <Txt size={13} mt={14} tone="plum">
          {waiting ? '잠시만 기다려 주세요.' : artId ? '친구가 상자를 열면 그림이 완성돼요.' : 'AI가 그릴 선물만 적어 주세요.\n개인정보는 빼 주세요.'}
        </Txt>
      </section>
      {!waiting && <Cta>
        <Btn onClick={submit} busy={busy} disabled={!artId && !prompt.trim()} enter>
          {artId ? '포장해서 친구에게 보내기' : '픽셀 선물 만들기'}
        </Btn>
        {artId && <Btn kind="line" onClick={() => navigate(paths.draw)} disabled={busy}>다른 선물 만들기</Btn>}
      </Cta>}
    </Scene>
  )
}
