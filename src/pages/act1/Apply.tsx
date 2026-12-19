import { useState } from 'react'
import { Btn, Cta, Gif, Scene, Txt, errMsg, toast, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken, setSanta } from '../../lib/session'
import type { QA } from '../../lib/types'
import './act1.css'

const QUESTIONS: { q: string; options: string[] }[] = [
  { q: '올해 크리스마스 계획을\n말씀해 주십시오.', options: ['이불 속에서 뒹굴기', '넷플릭스 정주행', '배달 음식 먹기', '아직 계획이 없습니다'] },
  {
    q: '크리스마스 이브 밤, 전 애인에게\n“잘 지내?”가 온다면?',
    options: ['읽고 답장하지 않는다', '잘 지낸다고 답장한다', '다시 만날지 고민한다', '차단한다'],
  },
  { q: '배달 갔더니 선물 받을 사람이\n커플입니다. 어떻게 하시겠습니까?', options: ['그래도 배달한다', '선물을 반으로 쪼갠다', '그냥 내가 갖는다'] },
]
const LAST = QUESTIONS.length - 1

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

type Step = 'name' | number | 'review'

/** 면접 UI-06(이름) → 07~09(질문 3개) → 11(심사). UI-10 AI 꼬리 질문은 빼기로 했다 */
export default function Apply() {
  const [step, setStep] = useState<Step>('name')
  const [nickname, setNickname] = useState(() => localStorage.getItem('nickname') ?? '')
  const [picks, setPicks] = useState<string[]>(['', '', ''])
  usePreload('gif/santa-crt.gif')

  const start = () => {
    const name = nickname.trim()
    if (!name) return toast('이름을 입력해 주세요.')
    try {
      localStorage.setItem('nickname', name)
    } catch {
      // 저장 못 해도 이번 면접에는 쓴다
    }
    setStep(0)
  }

  const next = async (n: number) => {
    if (!picks[n]) return toast('답변을 선택해 주세요.')
    if (n < LAST) return setStep(n + 1)
    setStep('review')
    try {
      const answers: QA[] = QUESTIONS.map((x, i) => ({ question: x.q.replace(/\n/g, ' '), answer: picks[i] }))
      const [santa] = await Promise.all([api.createSanta(nickname.trim(), answers, getPendingToken() ?? undefined), wait(2600)])
      setSanta(santa)
      navigate(paths.result, true) // 뒤로 가기로 지원서를 다시 내지 않게 한다
    } catch (e) {
      toast(errMsg(e))
      setStep(LAST)
    }
  }

  if (step === 'review') {
    return (
      <Scene back={false}>
        <Txt size={19} mt={65} tone="accent">
          ANALYZING...
        </Txt>
        <Gif name="santa-crt" alt="컴퓨터로 지원서를 심사하는 산타" size={340} mt={70} />
        <Txt as="h1" size={28} mt={55}>
          염장 면역 심사 중
        </Txt>
        <div className="a1-load" role="progressbar" aria-label="심사 진행">
          <i />
        </div>
        <Txt size={15} mt={24} tone="muted">
          산타가 열심히 심사하고 있습니다.
        </Txt>
      </Scene>
    )
  }

  if (step === 'name') {
    return (
      <Scene className="iv iv--name">
        <Office talk="이름" />
        <section className="iv-sheet">
          <Txt size={19} tone="accent">
            INTERVIEW
          </Txt>
          <Txt as="h1" size={26} mt={18}>
            이름을 알려주세요!
          </Txt>
          <Txt size={15} mt={15} tone="muted">
            산타 면접에 사용할 이름입니다.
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
            <Btn onClick={start} enter>
              면접 시작
            </Btn>
          </Cta>
        </section>
      </Scene>
    )
  }

  const { q, options } = QUESTIONS[step]
  return (
    <Scene className="iv" back={() => setStep(step === 0 ? 'name' : step - 1)}>
      <header className="iv-head">
        <span>SOLO INTERVIEW</span>
        <b>
          {step + 1}/{QUESTIONS.length}
        </b>
      </header>
      <Office talk={q} />
      <section className="iv-panel">
        <span className="iv-tab">산타 면접관</span>
        <h1 className="iv-q" key={q} aria-live="polite">
          {q}
        </h1>
        <div className={`iv-options iv-options--${options.length}`} role="radiogroup" aria-label="답변 선택">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picks[step] === o}
              onClick={() => setPicks(picks.map((p, i) => (i === step ? o : p)))}
            >
              <i aria-hidden />
              {o}
            </button>
          ))}
        </div>
        <Btn onClick={() => void next(step)} enter>
          {step === LAST ? '면접 제출' : '다음'}
        </Btn>
      </section>
    </Scene>
  )
}

/** 면접실. 산타는 숨 쉬고 깜빡이며 받아 적고, talk(질문)가 바뀔 때마다 잠깐 말한다 */
function Office({ talk }: { talk: string }) {
  const part = (name: string) => `/pixel/char/santa-interviewer${name}.webp`
  return (
    <div className="iv-stage">
      <img className="iv-office" src="/pixel/bg/interview.webp" alt="" draggable={false} />
      <div className="iv-santa" role="img" aria-label="지원서를 들고 있는 산타 면접관">
        <img src={part('')} alt="" draggable={false} />
        <img className="iv-eyes" src={part('-eyes')} alt="" draggable={false} />
        <img key={talk} className="iv-mouth" src={part('-mouth')} alt="" draggable={false} />
        <img className="iv-hand" src={part('-hand')} alt="" draggable={false} />
      </div>
    </div>
  )
}
