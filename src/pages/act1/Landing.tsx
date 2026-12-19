import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA, TextField, DeptBar, toast } from '../../components/ui'
import { SantaMascot, GiftIcon } from '../../components/art'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { getSanta } from '../../lib/session'
import { Pop, Bob, Sparkles, CountUp } from './fx'
import Resume from '../act3/Resume'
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
  const santa = getSanta()
  // 다시 접속한 산타는 이어하기 화면부터 (처음부터 다시 누르면 기존 첫 화면)
  const [resume, setResume] = useState(() => !!santa)

  useEffect(() => {
    let seen = false
    try {
      seen = !!localStorage.getItem('introSeen')
    } catch {
      seen = true
    }
    if (!seen) navigate('/intro', true)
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

  if (resume) return <Resume onRestart={() => setResume(false)} />

  const apply = () => {
    const name = nickname.trim()
    if (!name) {
      toast('지원자 성함(닉네임)을 입력해 주십시오')
      return
    }
    localStorage.setItem('nickname', name)
    navigate('/apply')
  }

  return (
    <Page bg="snow">
      <DeptBar dept="hr" />
      <div className="landing">
        <Pop i={0} from="zoom">
          <div className="landing-hero">
            <Sparkles />
            <Bob amp={8}>
              <SantaMascot size={112} mood={wink ? 'wink' : 'idle'} />
            </Bob>
            <p className="landing-logo">산타도 솔로야</p>
          </div>
        </Pop>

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

        <Pop i={3}>
          <div className="landing-form">
            {santa && (
              <>
                <button className="landing-link" onClick={() => navigate('/gift')}>
                  다른 솔로 친구에게 반쪽 보내기
                </button>
                <button className="landing-link" onClick={() => navigate('/result')}>
                  이미 임명되셨나요? 내 합격 통지서 보기
                </button>
              </>
            )}
            <button className="landing-link" onClick={() => navigate('/plaza')}>
              산타 광장 구경하기
            </button>
            <button className="landing-link" onClick={() => navigate('/intro')}>
              인트로 다시 보기
            </button>
          </div>
        </Pop>
      </div>
      <BottomCTA>
        <TextField label="지원자 성함 (닉네임)" value={nickname} onChange={setNickname} onEnter={apply} maxLength={10} placeholder="예: 이불산타" />
        <Button full color="red" onClick={apply}>
          지원하기
        </Button>
      </BottomCTA>
    </Page>
  )
}
