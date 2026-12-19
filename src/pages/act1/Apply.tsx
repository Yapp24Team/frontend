import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA, Choice, TextField, Loading, toast } from '../../components/ui'
import { FadeSlide, Stamp } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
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
  '면접관이 답변에서 수상한 점을 발견했습니다.',
]

export default function Apply() {
  const nickname = localStorage.getItem('nickname') ?? ''
  const [step, setStep] = useState(0) // 0~2 기본 질문, 3 추가 질의
  const [picks, setPicks] = useState<string[]>(['', '', ''])
  const [followQ, setFollowQ] = useState('')
  const [followA, setFollowA] = useState('')
  const [busy, setBusy] = useState<'follow' | 'submit' | null>(null)

  useEffect(() => {
    if (!nickname) navigate('/', true)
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
    setBusy('follow')
    try {
      const r = await api.followUp(basics)
      setFollowQ(r.question)
      setStep(3)
    } catch (e) {
      toast(e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(null)
    }
  }

  const submit = async () => {
    const a = followA.trim()
    if (!a) {
      toast('추가 질의에 답변해 주십시오')
      return
    }
    setBusy('submit')
    try {
      const answers = [...basics, { question: followQ, answer: a }]
      const santa = await api.createSanta(nickname, answers, getPendingToken() ?? undefined)
      setSanta(santa)
      navigate('/result')
    } catch (e) {
      toast(e instanceof Error ? e.message : '서류에 문제가 생겼습니다. 다시 제출해 주십시오.')
      setBusy(null)
    }
  }

  if (busy) {
    return (
      <Page bg="paper">
        <div className="apply-loading">
          <Bob amp={10} dur={0.9}>
            <SantaMascot size={120} mood="shock" />
          </Bob>
          <Loading message={busy === 'follow' ? '면접관이 서류를 검토 중입니다' : '북극의원에서 염장 면역을 검사 중입니다'} />
        </div>
      </Page>
    )
  }

  const progress = ((step + 1) / 4) * 100

  return (
    <Page bg="paper">
      <div className="apply">
        <Pop i={0}>
          <header className="apply-head">
            <span className="apply-doc">임시 산타 입사지원서</span>
            <span className="apply-step">{step + 1} / 4</span>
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
          {step < 3 ? (
            <section className="apply-q">
              <p className="apply-no">문항 {step + 1}</p>
              <h2 className="apply-text">{QUESTIONS[step].q}</h2>
              <Choice
                options={QUESTIONS[step].options}
                value={picks[step]}
                onChange={(v) => setPicks(picks.map((p, i) => (i === step ? v : p)))}
              />
            </section>
          ) : (
            <section className="apply-q apply-follow">
              <div className="apply-stamp">
                <Stamp text="면접관 추가 질의" color="red" />
              </div>
              <h2 className="apply-text">{followQ}</h2>
              <TextField value={followA} onChange={setFollowA} maxLength={50} placeholder="50자 이내로 답변해 주십시오" />
            </section>
          )}
        </FadeSlide>
      </div>
      <BottomCTA>
        {step < 3 ? (
          <Button full color="red" onClick={next}>
            {step < 2 ? '다음 문항' : '서류 제출'}
          </Button>
        ) : (
          <Button full color="red" onClick={submit}>
            최종 제출
          </Button>
        )}
      </BottomCTA>
    </Page>
  )
}
