import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA, Choice, Loading, DeptBar, toast } from '../../components/ui'
import { FadeSlide } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken, setSanta } from '../../lib/session'
import type { QA } from '../../lib/types'
import { Pop, Bob } from './fx'
import './Apply.css'

const QUESTIONS: { q: string; options: string[] }[] = [
  { q: '올해 크리스마스 계획을 말씀해 주십시오.', options: ['이불 속', '넷플릭스', '배달 음식', '계획 없음'] },
  { q: '크리스마스 이브 밤, 전 애인에게 "잘 지내?"가 온다면?', options: ['읽씹', '답장', '재결합', '차단'] },
  {
    q: '배달 갔더니 선물 받을 사람이 커플입니다. 어떻게 하시겠습니까?',
    options: ['그래도 배달', '선물을 반으로 쪼갠다', '내가 갖는다'],
  },
]

const MOODS = ['idle', 'wink', 'happy', 'shock'] as const
const CHEERS = [
  '첫 문항입니다. 솔직하게, 어차피 합격입니다.',
  '전 애인 관련 문항입니다. 심호흡 후 선택해 주십시오.',
  '마지막 기본 문항입니다. 산타 적성이 드러납니다.',
]

export default function Apply() {
  const nickname = localStorage.getItem('nickname') ?? ''
  const [step, setStep] = useState(0) // 0~2 기본 질문
  const [picks, setPicks] = useState<string[]>(['', '', ''])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!nickname) navigate(paths.recruit, true)
  }, [nickname])

  if (!nickname) return null

  const basics: QA[] = QUESTIONS.map((x, i) => ({ question: x.q, answer: picks[i] }))

  const next = async () => {
    if (!picks[step]) {
      toast('답변을 선택해 주십시오')
      return
    }
    if (step < 2) {
      setStep(step + 1)
      return
    }
    setBusy(true)
    try {
      const santa = await api.createSanta(nickname, basics, getPendingToken() ?? undefined)
      setSanta(santa)
      navigate(paths.result, true) // 뒤로 가기로 지원서를 다시 내지 않게 한다
    } catch (e) {
      toast(e instanceof Error ? e.message : '서류에 문제가 생겼습니다. 다시 제출해 주십시오.')
      setBusy(false)
    }
  }

  if (busy) {
    return (
      <Page bg="paper">
        <DeptBar dept="hospital" step="1/5" />
        <div className="apply-loading">
          <Bob amp={10} dur={0.9}>
            <SantaMascot size={120} mood="shock" />
          </Bob>
          <Loading mascot={false} message="북극의원에서 염장 면역을 검사 중입니다" />
        </div>
      </Page>
    )
  }

  const onPickKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.repeat) return
    if ((e.target as HTMLElement).tagName === 'BUTTON' && !picks[step]) return
    e.preventDefault()
    next()
  }

  const progress = ((step + 1) / 3) * 100

  return (
    <Page bg="paper">
      <DeptBar dept="hr" step="1/5" />
      <div className="apply" onKeyDown={onPickKey}>
        <Pop i={0}>
          <header className="apply-head">
            <span className="apply-doc">임시 산타 입사지원서</span>
            <span className="apply-step">{step + 1} / 3</span>
          </header>
        </Pop>
        <div className="apply-bar" aria-hidden>
          <motion.div
            className="apply-bar-fill"
            initial={false}
            animate={{ scaleX: progress / 100 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          />
        </div>

        <Pop i={1}>
          <dl className="apply-meta">
            <div>
              <dt>지원자</dt>
              <dd>{nickname}</dd>
            </div>
            <div>
              <dt>지원 직무</dt>
              <dd>임시 산타</dd>
            </div>
          </dl>
        </Pop>

        <Pop i={2}>
          <div className="apply-guide">
            <Bob amp={3} dur={1.8}>
              <SantaMascot size={64} mood={MOODS[step]} />
            </Bob>
            <p className="apply-bubble">{CHEERS[step]}</p>
          </div>
        </Pop>

        <FadeSlide k={`q${step}`}>
          <section className="apply-q">
            <p className="apply-no">문항 {step + 1}</p>
            <h2 className="apply-text">{QUESTIONS[step].q}</h2>
            <Choice
              options={QUESTIONS[step].options}
              value={picks[step]}
              onChange={(v) => setPicks(picks.map((p, i) => (i === step ? v : p)))}
            />
          </section>
        </FadeSlide>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={next}>
          {step < 2 ? '다음 문항' : '서류 제출'}
        </Button>
      </BottomCTA>
    </Page>
  )
}
