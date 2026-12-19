import { useEffect, useState } from 'react'
import { Ani, Btn, Cta, Pic, Scene, Txt, usePreload } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { clearProgress, resumeTarget } from '../act3/progress'
import './act1.css'

/** UI-05 채용 공고. 이미 산타인 사람에게는 같은 공고에서 이어서 하기를 보여준다 */
export default function Landing() {
  const [, redraw] = useState(0)
  const santa = getSanta()
  const target = resumeTarget()
  usePreload('bg/interview.webp', 'char/santa-interviewer.webp', 'char/santa-interviewer-hand.webp', 'char/santa-interviewer-eyes.webp', 'char/santa-interviewer-mouth.webp')

  useEffect(() => {
    let seen = false
    try {
      seen = !!localStorage.getItem('introSeen')
    } catch {
      seen = true
    }
    // 공고부터 열어도 처음 온 사람은 스토리를 먼저 본다
    if (!seen && !getSanta()) navigate(paths.story, true)
  }, [])

  const restart = () => {
    if (!window.confirm('이 기기에 저장된 진행 기록이 지워집니다. 처음부터 다시 지원할까요?')) return
    clearProgress()
    redraw((n) => n + 1)
  }

  return (
    <Scene mail={!!santa}>
      <Txt size={19} mt={44} tone="accent">
        NORTH POLE / HIRING
      </Txt>
      <Ani name="logo" alt="솔로의 조건" w={340} h={113} mt={13} />
      <Pic src="/pixel/char/santa-clipboard.webp" alt="지원서를 든 산타" w={162} h={187} mt={33} className="is-float" />
      <Txt as="h1" size={32} mt={33}>
        임시 산타 구함
      </Txt>
      <Txt size={16} mt={12} tone="muted">
        12월 24–25일 · 재택근무
      </Txt>
      <div className="a1-req">{'지원 자격: 솔로\n우대 조건: 염장 면역 보유자'}</div>
      <Cta bottom={santa ? 10 : 19}>
        {santa && target ? (
          <>
            <Btn onClick={() => navigate(target)} enter>
              이어서 하기
            </Btn>
            <Btn kind="text" onClick={restart}>
              처음부터 다시
            </Btn>
          </>
        ) : (
          <>
            <Btn onClick={() => navigate(paths.interview)} enter>
              산타로 시작하기
            </Btn>
            <Txt size={13} tone="muted">
              닉네임만 있으면 선물을 만들 수 있어요
            </Txt>
          </>
        )}
      </Cta>
    </Scene>
  )
}
