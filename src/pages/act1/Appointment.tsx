import { useEffect } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA } from '../../components/ui'
import { Stamp, confettiBurst } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { navigate } from '../../lib/router'
import { getPendingToken, getSanta } from '../../lib/session'
import { Pop, Bob, Sparkles, CountUp } from './fx'
import './Appointment.css'

export default function Appointment() {
  const santa = getSanta()

  useEffect(() => {
    if (!santa) {
      navigate('/', true)
      return
    }
    const t = setTimeout(() => confettiBurst(), 700)
    return () => clearTimeout(t)
  }, [santa])

  if (!santa) return null

  const token = getPendingToken()
  const go = () => navigate(token ? `/x/${token}/reply` : '/gift')
  const no = String(santa.id).padStart(4, '0')

  return (
    <Page bg="snow">
      <div className="appt">
        <motion.article
          className="appt-paper"
          initial={{ opacity: 0, y: 60, scaleY: 0.8, scaleX: 1.05 }}
          animate={{ opacity: 1, y: 0, scaleY: 1, scaleX: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 12 }}
        >
          <Sparkles />
          <p className="appt-org">산타 인사팀</p>
          <p className="appt-no">임명 제2026-{no}호</p>
          <h1 className="appt-title">임 명 장</h1>

          <Pop i={2} from="zoom" className="appt-mascot">
            <Bob amp={5}>
              <SantaMascot size={96} mood="happy" />
            </Bob>
          </Pop>

          <Pop i={3}>
            <p className="appt-to">
              성명 <strong>{santa.nickname}</strong>
            </p>
            <p className="appt-lead">위 사람을 아래의 직위에 임명함.</p>
          </Pop>

          <Pop i={4}>
            <div className="appt-code">
              <span className="appt-code-label">코드네임</span>
              <span className="appt-code-name">{santa.codename}</span>
            </div>
          </Pop>

          <Pop i={5}>
            <p className="appt-eval">{santa.evaluation}</p>
          </Pop>

          <Pop i={6}>
            <div className="appt-fit">
              <span>산타 적합도</span>
              <strong>
                <CountUp to={santa.fitness} delay={0.9} suffix="%" />
              </strong>
            </div>
          </Pop>

          {santa.report && (
            <Pop i={7}>
              <div className="appt-fit">
                <span>염장 면역 수치</span>
                <strong>
                  <CountUp to={santa.report.immunity} delay={1.0} suffix="%" />
                </strong>
              </div>
            </Pop>
          )}

          <p className="appt-all">인력난으로 전원 합격</p>

          <footer className="appt-foot">
            <p>2026년 12월 24일</p>
            <p className="appt-sign">산타 인사팀장</p>
          </footer>

          <div className="appt-stamp">
            <Stamp text="합격" color="red" delay={0.9} />
          </div>
        </motion.article>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={go}>
          {token ? '답례 반쪽 보내러 가기' : '반쪽 선물 준비하기'}
        </Button>
      </BottomCTA>
    </Page>
  )
}
