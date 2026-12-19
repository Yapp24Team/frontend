import { useCallback, useEffect, useRef, useState } from 'react'
import { Btn, Cta, Message, Notice, Pic, Scene, Txt, errMsg, toast, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { openLink } from '../../lib/links'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import { giftImage, giftName } from '../../lib/types'
import { clearProgress, useProgress } from '../act3/progress'
import './act2.css'

const OPEN_MS = 2200
const KEY = 'drawn'

const hasDrawn = (id: number) => {
  try {
    return localStorage.getItem(KEY) === String(id)
  } catch {
    return false
  }
}
const markDrawn = (id: number) => {
  try {
    localStorage.setItem(KEY, String(id))
  } catch {
    // 저장 못 하면 다시 뽑아도 같은 반쪽이 나온다
  }
}

/**
 * UI-15 뽑기 → UI-16 개봉 → UI-17 내 반쪽.
 * token 이 있으면(친구 링크로 온 산타) 개봉한 뒤 친구 반쪽과 맞춰 본 결과(merged)로 간다.
 * 어떤 반쪽이 나올지는 면접 때 서버가 정해 둔다.
 */
export default function Draw({ token }: { token?: string }) {
  const santa = getSanta()
  const id = santa?.id
  const type = santa?.giftType
  const drawn = !!id && hasDrawn(id)
  const [step, setStep] = useState<'box' | 'open' | 'mine'>(drawn ? (token ? 'open' : 'mine') : 'box')
  const [ready, setReady] = useState(!token) // 친구 링크는 아직 열 수 있는지 먼저 확인한다
  const [busy, setBusy] = useState(false)
  const replied = useRef(false)
  useProgress(id ? (token ? paths.open(token) : paths.draw) : null)
  usePreload('bg/giftroom.webp', 'bg/cottage.webp', 'bg/snowpath.webp', 'bg/market.webp')

  // 뽑을 수 없게 된 링크면 내 반쪽만 보여준다
  const giveUp = useCallback((message: string) => {
    toast(message)
    setPendingToken(null)
    navigate(paths.draw, true)
  }, [])

  useEffect(() => {
    if (id && type) return
    // 반쪽 뽑기가 생기기 전에 저장된 산타는 반쪽이 없어 화면이 비므로, 기록을 지우고 다시 지원하게 한다
    if (id) clearProgress()
    navigate(token ? paths.shareLink(token) : paths.recruit, true)
  }, [id, type, token])

  useEffect(() => {
    if (!token || !id) return
    let alive = true
    api
      .getExchange(token)
      .then((ex) => {
        if (!alive || replied.current) return
        if (ex.fromSanta.id === id) navigate(paths.sent(token), true)
        else if (ex.completed) {
          setPendingToken(null)
          navigate(paths.merged(token), true)
        } else setReady(true)
      })
      .catch((e) => alive && giveUp(errMsg(e)))
    return () => {
      alive = false
    }
  }, [token, id, giveUp])

  useEffect(() => {
    if (step !== 'open' || !ready || !id || !type) return
    markDrawn(id)
    if (!token) {
      const t = window.setTimeout(() => setStep('mine'), OPEN_MS)
      return () => window.clearTimeout(t)
    }
    if (replied.current) return
    replied.current = true
    const reply = async () => {
      const gift = await api.createGift(id, type, '답례로 보내는 반쪽')
      await api.reply(token, { santaId: id, giftId: gift.id })
    }
    Promise.all([reply(), new Promise((r) => window.setTimeout(r, OPEN_MS))])
      .then(() => {
        setPendingToken(null)
        setLastToken(token)
        navigate(paths.merged(token), true)
      })
      .catch((e) => giveUp(errMsg(e)))
  }, [step, ready, id, type, token, giveUp])

  if (!santa || !type) return null
  if (!ready) return <Message wait title="선물을 가져오는 중" />

  const send = async () => {
    setBusy(true)
    try {
      navigate(paths.sent(await openLink(santa)))
    } catch (e) {
      toast(errMsg(e))
      setBusy(false)
    }
  }

  if (step === 'box')
    return (
      <Scene kind="gift" bg="giftroom">
        <Notice>반쪽 선물을 뽑아보세요!</Notice>
        <Pic src="/pixel/prop/gift.webp" alt="선물 상자" w={210} h={203} mt={205} className="is-float" />
        <Txt as="h1" size={27} mt={55} tone="plum">
          어떤 선물이 나올까?
        </Txt>
        <Txt size={14} mt={23} tone="plum">
          한 번만 뽑을 수 있어요.
        </Txt>
        <Cta>
          <Btn onClick={() => setStep('open')} enter>
            선물 뽑기
          </Btn>
        </Cta>
      </Scene>
    )

  if (step === 'open')
    return (
      <Scene kind="gift" bg="giftroom" back={false}>
        <Notice>선물 개봉 중</Notice>
        <Pic src="/pixel/prop/gift.webp" alt="열리는 선물 상자" w={208} h={201} mt={177} className="is-shake" />
        <Txt as="h1" size={30} mt={60} tone="accent">
          두근두근!
        </Txt>
        <Txt size={15} mt={6} tone="plum">
          반쪽 선물이 곧 나타나요
        </Txt>
      </Scene>
    )

  const name = giftName(type)
  return (
    <Scene kind="gift" bg="cottage" mail>
      <Notice>NEW GIFT!</Notice>
      <Pic src={giftImage(type)} alt={name} w={238} h={223} mt={172} className="is-pop" />
      <Txt as="h1" size={27} mt={38} tone="plum">
        {name}
      </Txt>
      <Txt size={14} mt={23} tone="plum">
        {`나머지 ${name.endsWith('짝') ? '한 짝' : '반쪽'}을 가진 솔로를 찾아요!`}
      </Txt>
      <Cta>
        <Btn onClick={send} busy={busy} enter>
          {busy ? '링크 만드는 중...' : '친구에게 선물 보내기'}
        </Btn>
        <Btn kind="line" onClick={() => navigate(paths.donate)}>
          후원하기
        </Btn>
      </Cta>
    </Scene>
  )
}
