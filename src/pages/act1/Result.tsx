import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Page, Button, BottomCTA, DeptBar, toast } from '../../components/ui'
import { Stamp, confettiBurst } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken, getSanta } from '../../lib/session'
import { toPng } from 'html-to-image'
import { Pop, Bob, Sparkles, CountUp } from './fx'
import './Result.css'

export default function Result() {
  const santa = getSanta()
  const report = santa?.report

  useEffect(() => {
    if (!santa) {
      navigate(paths.recruit, true)
      return
    }
    if (!report) {
      navigate(paths.recruit, true)
      return
    }
    const t = setTimeout(() => confettiBurst(), 2500)
    return () => clearTimeout(t)
  }, [santa, report])

  const token = getPendingToken()
  const nextPath = token ? paths.reply(token) : paths.send
  const go = () => navigate(nextPath)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.repeat) return
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return
      e.preventDefault()
      navigate(nextPath)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nextPath])

  const cardRef = useRef<HTMLElement>(null)
  const [saving, setSaving] = useState(false)

  if (!santa || !report) return null

  const save = async () => {
    const node = cardRef.current
    if (!node || saving) return
    setSaving(true)
    try {
      await document.fonts.ready
      const bg = getComputedStyle(document.documentElement).getPropertyValue('--gold-105').trim() || undefined
      const url = await toPng(node, { pixelRatio: 2, backgroundColor: bg, cacheBust: true })
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], 'santa-pass.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '임시 산타 합격 통지서' })
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return
          throw e
        }
      } else {
        const a = document.createElement('a')
        a.href = url
        a.download = 'santa-pass.png'
        document.body.appendChild(a)
        a.click()
        a.remove()
        toast('합격 통지서를 저장했습니다')
      }
    } catch {
      toast('저장에 실패했습니다. 잠시 후 다시 시도해 주십시오')
    } finally {
      setSaving(false)
    }
  }

  const no = String(santa.id).padStart(4, '0')

  return (
    <Page bg="snow">
      <DeptBar dept="hr" step="2/5" />
      <div className="rs">
        <motion.article
          className="rs-paper"
          ref={cardRef}
          initial={{ opacity: 0, y: 60, scaleY: 0.8, scaleX: 1.05 }}
          animate={{ opacity: 1, y: 0, scaleY: 1, scaleX: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 13 }}
        >
          <Sparkles />
          <img className="rs-deco rs-deco--clip" src="/figma/prop-clipboard.png" alt="클립보드" draggable={false} />
          <img className="rs-deco rs-deco--thermo" src="/figma/prop-thermometer.png" alt="체온계" draggable={false} />
          <header className="rs-head">
            <p className="rs-org">산타 인사팀 · 북극의원 합동 발급</p>
            <p className="rs-no">제2026-1224-{no}호</p>
          </header>
          <h1 className="rs-title">임시 산타 합격 통지서</h1>

          <Pop i={2}>
            <div className="rs-code">
              <span className="rs-code-label">코드네임</span>
              <span className="rs-code-name">{santa.codename}</span>
              <span className="rs-badge">{report.typeName}</span>
            </div>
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
                </div>
              </Pop>
            ))}
          </section>

          <Pop i={8}>
            <div className="rs-doc">
              <p className="rs-doc-rx">
                <strong>처방</strong> {report.prescription.replace(/^처방\s*:\s*/, "")}
              </p>
            </div>
          </Pop>

          <Pop i={9}>
            <div className="rs-hr">
              <p className="rs-hr-lead">위 사람을 임시 산타로 임명함.</p>
              <p className="rs-hr-all">인력난으로 전원 합격</p>
            </div>
          </Pop>

          <footer className="rs-foot">
            <p>2026년 12월 24일</p>
            <div className="rs-stamps">
              <div className="rs-stamp rs-stamp--l">
                <Stamp text="북극의원" color="green" delay={2.4} />
              </div>
              <div className="rs-stamp rs-stamp--r">
                <Stamp text="산타 인사팀" color="red" delay={2.9} />
              </div>
            </div>
          </footer>
        </motion.article>
      </div>
      <BottomCTA>
        <Button full variant="outline" color="green" loading={saving} onClick={save}>
          합격 통지서 저장
        </Button>
        <Button full color="red" onClick={go}>
          {token ? '답례 반쪽 보내러 가기' : '반쪽 보내러 가기'}
        </Button>
      </BottomCTA>
    </Page>
  )
}
