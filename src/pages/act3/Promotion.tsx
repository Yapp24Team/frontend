import { useEffect, useMemo } from 'react'
import { getSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import type { Statue } from '../../lib/types'
import { Page, Button, BottomCTA } from '../../components/ui'
import { Stamp, confettiBurst } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import StatueFigure from './StatueFigure'
import { Pop, Float, Sparkles } from './fx'
import './Promotion.css'

function readStatue(): Statue | null {
  try {
    const v = localStorage.getItem('statue')
    return v ? (JSON.parse(v) as Statue) : null
  } catch {
    return null
  }
}

const APPROVERS = ['담당', '인사팀장', '산타 본부장']

// 외부 후원처. 제휴 관계 아님 → 이름만 글자로, 로고·사진 금지, "제휴/공식 후원" 표현 금지
const REAL_DONATIONS = [
  { emoji: '🎁', title: '아이의 소원 이뤄주기', org: '초록우산 산타원정대', url: 'https://santa.chorogusan.or.kr' },
  { emoji: '🥛', title: '혼자 계신 어르신 안부 묻기', org: '어르신의 안부를 묻는 우유배달', url: 'https://milk1009.org' },
]

export default function Promotion() {
  const santa = getSanta()
  const statue = useMemo(readStatue, [])

  useEffect(() => {
    if (!santa || !statue) {
      navigate(santa ? '/donate' : '/', true)
      return
    }
    const t = setTimeout(() => confettiBurst(), 2300)
    return () => clearTimeout(t)
  }, [santa, statue])

  if (!santa || !statue) return null

  const no = `산타인사 제2026-1224-${String(santa.id).padStart(4, '0')}호`

  return (
    <Page bg="snow">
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
          <section className="promo-real" aria-labelledby="promo-real-title">
            <h2 className="promo-h2" id="promo-real-title">진짜 산타가 되어볼까요?</h2>
            <ul className="promo-real-list">
              {REAL_DONATIONS.map((d) => (
                <li key={d.url}>
                  <a className="promo-real-link" href={d.url} target="_blank" rel="noopener noreferrer">
                    <span className="promo-real-emoji" aria-hidden="true">{d.emoji}</span>
                    <span className="promo-real-text">
                      <b>{d.title}</b>
                      <span>{d.org}</span>
                    </span>
                    <span className="promo-real-go" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="promo-real-note">외부 페이지로 이동합니다. 본 서비스는 위 단체들과 제휴 관계가 아닙니다.</p>
          </section>
        </Pop>

        <Pop delay={2.8}>
          <section className="promo-statue">
            <h2 className="promo-h2">나의 동상</h2>
            <StatueFigure tier={statue.tier} size="l" />
            <p className="promo-tier">{statue.tier} 동상</p>
            <p className="promo-epitaph">{statue.epitaph}</p>
          </section>
        </Pop>

        <Pop delay={3.2}>
          <section className="promo-share">
            <p className="promo-share-hint">캡처해서 공유하세요</p>
            <div className="promo-card">
              <p className="promo-card-badge">정식 산타</p>
              <div className="promo-card-fig">
                <StatueFigure tier={statue.tier} size="m" />
              </div>
              <p className="promo-card-code">{santa.codename}</p>
              {santa.report && (
                <p className="promo-card-immu">
                  염장 면역 {santa.report.immunity}% · {santa.report.typeName}
                </p>
              )}
              <p className="promo-card-epitaph">{statue.epitaph}</p>
              <p className="promo-card-url">{window.location.origin}</p>
            </div>
          </section>
        </Pop>
      </div>
      <BottomCTA>
        <Button full onClick={() => navigate('/tree')}>
          트리 보러 가기
        </Button>
      </BottomCTA>
    </Page>
  )
}
