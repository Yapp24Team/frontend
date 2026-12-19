import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA, TextField, DeptBar, toast } from '../../components/ui'
import { GiftIcon, Envelope } from '../../components/art'
import { pendingCount } from '../../components/ui/DeptBar'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { Pop, Bob, Sparkles, CountUp } from './fx'
import { STEPS, clearProgress, resumeTarget } from '../act3/progress'
import './Landing.css'

const ROWS: [string, string][] = [
  ['근무일', '12월 24~25일 (산타 병가 기간)'],
  ['근무지', '방구석(재택)'],
  ['자격', '염장 면역 보유자'],
  ['우대', '커플 사진에 무반응 가능자'],
]

export default function Landing() {
  const [nickname, setNickname] = useState(() => localStorage.getItem('nickname') ?? '')
  const [count, setCount] = useState<number | null>(null)
  const [wink, setWink] = useState(false)
  const [, setTick] = useState(0)
  const santa = getSanta()
  const target = santa ? resumeTarget() : null
  const done = !!santa?.promoted
  const [mail, setMail] = useState(0)
  useEffect(() => {
    if (!santa) return
    let alive = true
    api
      .inbox(santa.id)
      .then((box) => alive && setMail(pendingCount(box)))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [santa?.id])
  const restart = () => {
    if (!window.confirm('이 기기에 저장된 진행 기록이 지워집니다. 처음부터 다시 지원할까요?')) return
    clearProgress()
    setNickname('')
    setTick((n) => n + 1)
  }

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

  useEffect(() => {
    let alive = true
    api
      .tree()
      .then((t) => alive && setCount(t.santaCount))
      .catch(() => {})
    const id = window.setInterval(() => {
      setWink(true)
      window.setTimeout(() => setWink(false), 700)
    }, 3200)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [])

  const apply = () => {
    const name = nickname.trim()
    if (!name) {
      toast('지원자 성함(닉네임)을 입력해 주십시오')
      return
    }
    localStorage.setItem('nickname', name)
    navigate(paths.interview)
  }

  return (
    <Page bg="snow">
      <DeptBar dept="hr" />
      <div className="landing">
        <Pop i={0} from="zoom">
          <div className="landing-hero">
            <Sparkles />
            <Bob amp={6}>
              <img className={`landing-logo-img${wink ? ' is-wink' : ''}`} src="/figma/logo.png" alt="솔로의 조건" draggable={false} />
            </Bob>
          </div>
        </Pop>

        {santa && target ? (
          <Pop i={1}>
            <section className="landing-me">
              {/* 메시지함은 여기 편지 한 통으로만 들어간다 */}
              <button type="button" className="landing-mail" onClick={() => navigate(paths.inbox)} aria-label={`메시지함${mail ? `, 새 소식 ${mail}개` : ''}`}>
                <Envelope size={56} open={mail > 0} />
                <span className="landing-mail-label">메시지함</span>
                {mail > 0 && <span className="landing-mail-badge">{mail}</span>}
              </button>
              <h1 className="landing-me-title">{santa.nickname} 산타</h1>
              <p className="landing-me-name">{santa.codename}</p>
              <p className="landing-me-sub">{done ? '정식 산타 발령 완료' : `진행 중: ${STEPS[target.step]}`}</p>
              <ol className="landing-me-steps" aria-label="진행 단계">
                {STEPS.map((label, i) => {
                  const state = done || i < target.step ? 'done' : i === target.step ? 'now' : 'todo'
                  return (
                    <li key={label} className={`landing-me-step is-${state}`}>
                      <i />
                      <span>{label}</span>
                    </li>
                  )
                })}
              </ol>
              <button type="button" className="landing-restart" onClick={restart}>
                처음부터 다시
              </button>
            </section>
          </Pop>
        ) : (
        <Pop i={1}>
          <div className="landing-poster">
            <p className="landing-tag">산타 인사팀 채용공고 제2026-1224호</p>
            <h1 className="landing-title">
              임시 산타
              <br />
              구함
            </h1>
            <p className="landing-sub">산타가 급성 염장 증후군으로 쓰러졌습니다.</p>

            <dl className="landing-table">
              {ROWS.map(([k, v], i) => (
                <motion.div
                  className="landing-row"
                  key={k}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.08, type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </motion.div>
              ))}
            </dl>

            <p className="landing-note">* 인력난으로 전원 합격</p>
          </div>
        </Pop>
        )}

        {count !== null && (
          <Pop i={2}>
            <div className="landing-count">
              <GiftIcon size={28} half="full" />
              <span>
                현재 지원자 <strong><CountUp to={count} delay={0.6} suffix="명" /></strong> (경쟁률 없음)
              </span>
            </div>
          </Pop>
        )}

      </div>
      <BottomCTA>
        {santa && target ? (
          <>
            <Button full color="red" onClick={() => navigate(target && !done ? target.path : paths.send)}>
              {target && !done ? `이어서 하기 · ${STEPS[target.step]}` : '솔로 친구에게 반쪽 보내기'}
            </Button>
          </>
        ) : (
          <>
            <TextField label="지원자 성함 (닉네임)" value={nickname} onChange={setNickname} onEnter={apply} maxLength={10} placeholder="예: 이불산타" />
            <Button full color="red" onClick={apply}>
              지원하기
            </Button>
          </>
        )}
      </BottomCTA>
    </Page>
  )
}
