import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { getSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { Page, Button, BottomCTA, DeptBar, toast } from '../../components/ui'
import { Stamp, confettiBurst } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { Pop, Float, Sparkles } from './fx'
import './Promotion.css'
import { useProgress } from './progress'

const APPROVERS = ['담당', '인사팀장', '산타 본부장']

export default function Promotion() {
  const santa = getSanta()
  useProgress(santa?.promoted ? paths.promotion : null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)

  const saveCard = async () => {
    if (!cardRef.current || saving) return
    setSaving(true)
    try {
      await document.fonts.ready
      const url = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true })
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], 'santa-card.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '솔로의 조건' })
          return
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return
        }
      }
      const a = document.createElement('a')
      a.href = url
      a.download = 'santa-card.png'
      a.click()
    } catch {
      toast('카드 저장에 실패했습니다. 화면을 캡처해 주세요.')
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (!santa) {
      navigate(paths.recruit, true)
      return
    }
    // 배달 실적을 보고하기 전에는 발령 공문을 볼 수 없다
    if (!santa.promoted) {
      navigate(paths.donate, true)
      return
    }
    const t = setTimeout(() => confettiBurst(), 2300)
    return () => clearTimeout(t)
  }, [santa])

  if (!santa?.promoted) return null

  const no = `산타인사 제2026-1224-${String(santa.id).padStart(4, '0')}호`

  return (
    <Page bg="snow">
      <DeptBar dept="hr" />
      <div className="promo-wrap">
        <Pop>
          <section className="promo-doc">
            <div className="promo-mascot">
              <Sparkles />
              <Float>
                <SantaMascot size={88} mood="happy" />
              </Float>
            </div>
            <p className="promo-no">{no}</p>
            <h1 className="promo-title">인사 발령 공문</h1>
            <div className="promo-line" />
            <p className="promo-name">{santa.codename}</p>
            {santa.report && (
              <p className="promo-immu">
                염장 면역 수치 {santa.report.immunity}% / {santa.report.typeName}
              </p>
            )}
            <p className="promo-move">
              <span className="promo-from">임시 산타</span>
              <span className="promo-arrow">{'->'}</span>
              <span className="promo-to">정식 산타</span>
            </p>
            <p className="promo-body">
              위 사람은 배달 실적 1건을 달성하여 정식 채용 조건을 충족하였으므로, 2026년 12월 24일부로 정식 산타에 임명합니다.
              퇴사는 불가하며, 연봉은 쿠키 한 접시입니다.
            </p>
            <div className="promo-sign">
              {APPROVERS.map((a, i) => (
                <div className="promo-sign-cell" key={a}>
                  <span className="promo-sign-label">{a}</span>
                  <div className="promo-sign-box">
                    <Stamp text="승인" color="red" delay={0.4 + i * 0.6} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Pop>

        <Pop delay={2.4}>
          <section className="promo-share">
            <p className="promo-share-hint">정식 산타 인증 카드를 저장해 공유하세요</p>
            <div className="promo-card" ref={cardRef}>
              <img className="promo-card-frame" src="/figma/card-idbadge.png" alt="정식 산타 사원증 틀" />
              <div className="promo-card-text">
                <p className="promo-card-badge">정식 산타</p>
                <p className="promo-card-code">{santa.codename}</p>
                {santa.report && (
                  <>
                    <p className="promo-card-immu">염장 면역 {santa.report.immunity}%</p>
                    <p className="promo-card-type">{santa.report.typeName}</p>
                  </>
                )}
              </div>
            </div>
            <div className="promo-save">
              <Button full variant="outline" loading={saving} onClick={saveCard}>
                카드 저장
              </Button>
            </div>
          </section>
        </Pop>
      </div>
      <BottomCTA>
        <Button full onClick={() => navigate(paths.inbox)}>
          메시지함으로
        </Button>
      </BottomCTA>
    </Page>
  )
}
