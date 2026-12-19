import { useEffect } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA } from '../../components/ui'
import { Stamp, confettiBurst } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { navigate } from '../../lib/router'
import { getSanta } from '../../lib/session'
import { Pop, Bob, Sparkles, CountUp } from './fx'
import './Result.css'

export default function Result() {
  const santa = getSanta()
  const report = santa?.report

  useEffect(() => {
    if (!santa) {
      navigate('/', true)
      return
    }
    if (!report) {
      navigate('/appointment', true)
      return
    }
    const t = setTimeout(() => confettiBurst(), 1500)
    return () => clearTimeout(t)
  }, [santa, report])

  if (!santa || !report) return null

  const no = String(santa.id).padStart(4, '0')

  return (
    <Page bg="snow">
      <div className="rs">
        <motion.article
          className="rs-paper"
          initial={{ opacity: 0, y: 60, scaleY: 0.8, scaleX: 1.05 }}
          animate={{ opacity: 1, y: 0, scaleY: 1, scaleX: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 13 }}
        >
          <Sparkles />
          <header className="rs-head">
            <p className="rs-org">북극의원</p>
            <p className="rs-no">검사 제2026-{no}호</p>
          </header>
          <h1 className="rs-title">염장 면역 정밀검사 결과서</h1>

          <Pop i={1}>
            <dl className="rs-meta">
              <div>
                <dt>검사 대상</dt>
                <dd>{santa.nickname}</dd>
              </div>
              <div>
                <dt>검사일</dt>
                <dd>2026-12-24</dd>
              </div>
            </dl>
          </Pop>

          <Pop i={2} from="zoom">
            <div className="rs-total">
              <Bob amp={4}>
                <SantaMascot size={64} mood="happy" />
              </Bob>
              <div className="rs-total-box">
                <span className="rs-total-label">종합 염장 면역 수치</span>
                <strong className="rs-total-num">
                  <CountUp to={report.immunity} delay={0.5} dur={1.3} suffix="%" />
                </strong>
              </div>
            </div>
          </Pop>

          <section className="rs-metrics">
            {report.metrics.slice(0, 4).map((m, i) => (
              <Pop key={m.name} i={3 + i}>
                <div className="rs-metric">
                  <div className="rs-metric-top">
                    <span className="rs-metric-name">{m.name}</span>
                    <span className="rs-metric-score">
                      <CountUp to={m.score} delay={0.9 + i * 0.35} dur={0.8} />
                    </span>
                  </div>
                  <div className="rs-track">
                    <motion.div
                      className="rs-fill"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.max(0, Math.min(100, m.score)) / 100 }}
                      transition={{ delay: 0.9 + i * 0.35, type: 'spring', stiffness: 90, damping: 14 }}
                    />
                  </div>
                  <p className="rs-metric-comment">{m.comment}</p>
                </div>
              </Pop>
            ))}
          </section>

          <Pop i={7}>
            <div className="rs-type">
              <span className="rs-type-label">솔로 유형</span>
              <h2 className="rs-type-name">{report.typeName}</h2>
              <p className="rs-type-desc">{report.typeDescription}</p>
            </div>
          </Pop>

          <Pop i={8}>
            <div className="rs-doc">
              <p className="rs-doc-label">담당 엘프 의사 소견</p>
              <p className="rs-doc-text">{report.opinion}</p>
              <p className="rs-doc-rx">
                <strong>처방</strong> {report.prescription}
              </p>
            </div>
          </Pop>

          <footer className="rs-foot">
            <p>2026년 12월 24일</p>
            <p className="rs-sign">북극의원 담당의 엘프</p>
          </footer>

          <div className="rs-stamp">
            <Stamp text="북극의원" color="green" delay={2.4} />
          </div>
        </motion.article>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={() => navigate('/appointment')}>
          위 검사 결과에 따라 임시 산타로 임명합니다
        </Button>
      </BottomCTA>
    </Page>
  )
}
