import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import { GIFTS, giftImage, type Exchange } from '../../lib/types'
import { BottomCTA, Button, DeptBar, Page, toast } from '../../components/ui'
import { GiftGacha, GiftMatch, confettiBurst } from '../../components/motion'
import { Head, Pop, Sparkles, Wait, errMsg } from './shared'

type Step = 'gacha' | 'drum' | 'match' | 'result'

const nameOf = (t: string) => GIFTS.find((g) => g.type === t)?.name ?? t

export default function Reveal({ token }: { token: string }) {
  const santa = getSanta()
  const [ex, setEx] = useState<Exchange | null>(null)
  const [step, setStep] = useState<Step>('gacha')
  const [matched, setMatched] = useState<boolean | null>(null)
  const [done, setDone] = useState<Exchange | null>(null)
  const recorded = useRef(false)

  useEffect(() => {
    if (!santa) navigate(paths.shareLink(token), true)
  }, [santa, token])

  useEffect(() => {
    let alive = true
    api
      .getExchange(token)
      .then((e) => alive && setEx(e))
      .catch((e) => alive && toast(errMsg(e)))
    return () => {
      alive = false
    }
  }, [token])

  // 뽑기 연출이 끝나면 두구두구 1초 뒤 공개
  useEffect(() => {
    if (step !== 'drum') return
    const t = window.setTimeout(() => setStep('match'), 1400)
    return () => window.clearTimeout(t)
  }, [step])

  if (!santa) return null

  const record = async () => {
    if (recorded.current) return
    recorded.current = true
    try {
      const gift = await api.createGift(santa.id, santa.giftType, '답례로 보내는 반쪽')
      const res = await api.reply(token, { santaId: santa.id, giftId: gift.id })
      setDone(res)
      setLastToken(token)
    } catch (e) {
      toast(errMsg(e))
    }
    setPendingToken(null)
  }

  const onMatchDone = (m: boolean) => {
    setMatched(m)
    if (m) confettiBurst()
    setStep('result')
    void record()
  }

  const mine = santa.giftType

  if (!ex) {
    return (
      <Page bg="snow">
        <Wait message="선물상자를 가져오는 중" />
      </Page>
    )
  }

  const theirs = ex.fromGift.type

  if (step === 'gacha') {
    return (
      <Page bg="snow">
        <DeptBar />
        <div className="a2-body a2-rv">
          <h1 className="a2-rv-title">내 반쪽은?</h1>
          <div className="a2-rv-stage">
            <GiftGacha type={mine} onDone={() => setStep((s) => (s === 'gacha' ? 'drum' : s))} />
          </div>
        </div>
      </Page>
    )
  }

  if (step === 'drum') {
    return (
      <Page bg="snow">
        <DeptBar />
        <div className="a2-body a2-rv">
          <div className="a2-rv-mine">
            <img src={giftImage(mine, 'half')} alt="" />
            <b>{nameOf(mine)}</b>
          </div>
          <motion.h1
            className="a2-rv-title"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
          >
            친구는 뭐 골랐을까요?
          </motion.h1>
          <p className="a2-rv-drum">두구두구두구</p>
        </div>
      </Page>
    )
  }

  if (step === 'match') {
    return (
      <Page bg="snow">
        <DeptBar />
        <div className="a2-body a2-rv">
          <h1 className="a2-rv-title">{ex.fromSanta.codename}의 반쪽 공개</h1>
          <div className="a2-rv-stage">
            <GiftMatch mine={mine} theirs={theirs} onDone={onMatchDone} />
          </div>
        </div>
      </Page>
    )
  }

  const isMatch = matched === true
  const name = done?.completedName ?? ex.completedName
  const story = done?.completedStory ?? ex.completedStory

  return (
    <Page bg="snow">
      <DeptBar />
      <div className="a2-body a2-rv">
        {isMatch ? (
          <>
            <Head eyebrow="완벽한 한 쌍" mood="happy" title="두 반쪽이 하나가 됐어요" />
            <Pop i={1}>
              <div className="a2-final">
                <Sparkles count={8} />
                <img className="a2-rv-pair" src={giftImage(mine, 'pair')} alt="" />
                <span className="a2-final-label">완성 선물</span>
                <h2 className="a2-final-name">{name ?? nameOf(mine)}</h2>
                {story ? <p className="a2-final-story">{story}</p> : null}
              </div>
            </Pop>
          </>
        ) : (
          <>
            <Head eyebrow="짝이 달라요" mood="sad" title="아이고 아쉬워요!" sub="다른 솔로 친구와 합쳐보세요" />
            <Pop i={1}>
              <div className="a2-rv-miss">
                <div>
                  <img src={giftImage(mine, 'half')} alt="" />
                  <b>{nameOf(mine)}</b>
                  <span>내 반쪽</span>
                </div>
                <div>
                  <img src={giftImage(theirs, 'half')} alt="" />
                  <b>{nameOf(theirs)}</b>
                  <span>친구 반쪽</span>
                </div>
              </div>
            </Pop>
          </>
        )}
      </div>
      <BottomCTA>
        <div className="a2-cta">
          {isMatch ? (
            <>
              <Button full color="red" onClick={() => navigate(paths.review)}>
                정식 산타 되러 가기
              </Button>
              <Button full variant="ghost" color="green" onClick={() => navigate(paths.send)}>
                다른 친구에게도 보내기
              </Button>
            </>
          ) : (
            <>
              <Button full color="red" onClick={() => navigate(paths.send)}>
                내 반쪽 보내러 가기
              </Button>
              <Button full variant="ghost" color="green" onClick={() => navigate(paths.review)}>
                정식 산타 되러 가기
              </Button>
            </>
          )}
        </div>
      </BottomCTA>
    </Page>
  )
}
