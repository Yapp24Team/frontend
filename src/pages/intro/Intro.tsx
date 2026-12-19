import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { navigate } from '../../lib/router'
import './intro.css'

// 프롤로그: 산타를 구하라 (Figma "산타도 솔로야 v3 / 00 프롤로그")
// 01 산타가 쓰러졌다 → 02 북극의원 진단서 → 03 배달 금지 → 04 산타의 외침 → 05 구인공고

/** 일러스트 한 겹. inset 은 Figma 프레임 기준 비율(위 오른쪽 아래 왼쪽) */
type Layer = { src: string; inset?: string; className?: string }

/** 남는 높이에 맞춰 비율을 지키며 줄어드는 일러스트 (스크롤이 생기지 않게) */
function Illust({ layers, w, h, label }: { layers: Layer[]; w: number; h: number; label: string }) {
  return (
    <div className="pro-illust-box" style={{ '--ratio': w / h } as CSSProperties}>
      <motion.div
      className="pro-illust"
      style={{ aspectRatio: `${w} / ${h}` }}
      role="img"
      aria-label={label}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {layers.map((l) => (
        <div key={l.src} className={`pro-layer${l.className ? ` ${l.className}` : ''}`} style={{ inset: l.inset ?? '0' }}>
          <img src={l.src} alt="" draggable={false} />
        </div>
      ))}
      </motion.div>
    </div>
  )
}

const S1: Layer[] = [
  { src: '/intro/s1/frame.svg' },
  { src: '/intro/s1/arched-window.svg', inset: '3.74% 13.45% 65.86% 50.58%' },
  { src: '/intro/s1/bedstead.svg', inset: '31.94% 0 0 0' },
  { src: '/intro/s1/feather-pillow.svg', inset: '39.65% 19.01% 37.89% 10.82%' },
  { src: '/intro/s1/santas-beard.svg', inset: '37.89% 31.87% 31.28% 17.84%', className: 'mv-shiver' },
  { src: '/intro/s1/feverish-face.svg', inset: '38.33% 38.01% 45.59% 23.68%', className: 'mv-shiver' },
  { src: '/intro/s1/drooping-nightcap.svg', inset: '24.01% 38.89% 52.2% 16.08%', className: 'mv-shiver' },
  { src: '/intro/s1/ice-bag.svg', inset: '15.86% 45.91% 69.38% 32.16%', className: 'mv-shiver mv-icebag' },
  { src: '/intro/s1/thermometer.svg', inset: '46.48% 24.85% 45.37% 47.66%', className: 'mv-shiver mv-thermo' },
  { src: '/intro/s1/patchwork-quilt.svg', inset: '57.93% 0 6.39% 0', className: 'mv-breathe' },
  { src: '/intro/s1/footboard.svg', inset: '87.22% 0 0 0' },
  { src: '/intro/s1/bedside-candle.svg', inset: '50.66% 85.38% 31.28% 0', className: 'mv-flicker' },
]

const S3: Layer[] = [
  { src: '/intro/s3/group.svg' },
  { src: '/intro/s3/arched-midnight-window.svg', inset: '2.76% 21.05% 60.92% 23.39%' },
  { src: '/intro/s3/candle.svg', inset: '13.79% 5.26% 65.06% 78.95%', className: 'mv-flicker' },
  { src: '/intro/s3/carved-bed.svg', inset: '32.18% 4.09% 6.21% 30.99%' },
  { src: '/intro/s3/pillow.svg', inset: '40% 8.19% 40.69% 49.71%' },
  { src: '/intro/s3/santa.svg', inset: '36.78% 12.87% 38.39% 53.8%', className: 'mv-shiver' },
  { src: '/intro/s3/ice-bag.svg', inset: '28.97% 15.79% 59.54% 66.67%', className: 'mv-shiver' },
  { src: '/intro/s3/cobalt-quilt.svg', inset: '52.87% 4.68% 12.64% 31.58%' },
  { src: '/intro/s3/elf-boots.svg', inset: '78.62% 64.91% 6.67% 5.26%' },
  { src: '/intro/s3/doctor-coat.svg', inset: '51.49% 57.31% 16.78% 5.85%' },
  { src: '/intro/s3/elf-face.svg', inset: '36.32% 65.5% 45.75% 5.85%', className: 'mv-nod' },
  { src: '/intro/s3/teal-doctor-cap.svg', inset: '28.05% 69.01% 57.7% 9.94%', className: 'mv-nod' },
  { src: '/intro/s3/raised-clipboard.svg', inset: '34.48% 43.86% 42.99% 32.75%', className: 'mv-verdict' },
  { src: '/intro/s3/gripping-hand.svg', inset: '51.03% 63.16% 42.53% 29.82%', className: 'mv-verdict' },
  { src: '/intro/s3/foreground-bedpost.svg', inset: '73.1% 5.26% 7.59% 33.33%' },
  { src: '/intro/s3/frame-corners.svg', inset: '1.38% 1.75% 1.15% 1.75%' },
]

const S4: Layer[] = [
  { src: '/intro/s4/frame.svg' },
  { src: '/intro/s4/snow-window.svg', inset: '6.21% 74.56% 59.31% 0' },
  { src: '/intro/s4/cobalt-flash.svg', inset: '2.76% 0 28.97% 0', className: 'mv-flash' },
  { src: '/intro/s4/wooden-cupboard.svg', inset: '44.83% 0 12.41% 85.96%' },
  { src: '/intro/s4/nightstand.svg', inset: '60.69% 84.21% 20% 0' },
  { src: '/intro/s4/bedstead.svg', inset: '50.34% 12.28% 24.83% 8.77%' },
  { src: '/intro/s4/pillow.svg', inset: '56.55% 21.93% 31.03% 14.91%' },
  { src: '/intro/s4/flying-ice-bag.svg', inset: '6.9% 62.28% 78.62% 16.67%', className: 'mv-fly' },
  { src: '/intro/s4/flight-dashes.svg', inset: '22.07% 63.16% 71.03% 21.93%', className: 'mv-dash' },
  { src: '/intro/s4/santa-nightshirt.svg', inset: '40% 21.05% 30.34% 17.54%', className: 'mv-rise' },
  { src: '/intro/s4/pointing-hand.svg', inset: '28.28% 8.77% 55.17% 71.05%', className: 'mv-rise mv-point' },
  { src: '/intro/s4/santa-head.svg', inset: '25.52% 35.09% 37.93% 12.28%', className: 'mv-rise' },
  { src: '/intro/s4/determined-expression.svg', inset: '31.03% 42.98% 59.31% 35.96%', className: 'mv-rise' },
  { src: '/intro/s4/bracing-hand.svg', inset: '61.38% 75.44% 32.41% 14.04%' },
  { src: '/intro/s4/blue-quilt.svg', inset: '63.45% 5.26% 4.83% 5.26%' },
  { src: '/intro/s4/footboard.svg', inset: '87.59% 0.88% 0 0.88%' },
]

const ROWS: [string, string][] = [
  ['근무일', '12월 24~25일 (산타 병가 기간)'],
  ['근무지', '방구석(재택)'],
  ['자격', '염장 면역 보유자'],
  ['우대', '커플 사진에 무반응 가능자'],
]

/** 본문 요소가 차례로 올라오게 */
function Rise({ i = 0, children, className }: { i?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 + i * 0.12, duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

const STEPS: { body: ReactNode; light?: boolean }[] = [
  {
    body: (
      <>
        <Illust layers={S1} w={342} h={454} label="얼음주머니를 올리고 체온계를 문 채 앓아누운 산타" />
        <Rise className="pro-caption">
          <p className="pro-sub">크리스마스 이브 아침, 북극.</p>
          <p className="pro-head">…산타가 쓰러졌다.</p>
          <span className="pro-chip pro-chip--hot">39.9℃</span>
        </Rise>
      </>
    ),
  },
  {
    body: (
      <>
        <motion.section
          className="pro-diagnosis"
          initial={{ opacity: 0, y: -24, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        >
          <p className="pro-mono pro-mono--red">NORTH POLE CLINIC / 1224</p>
          <h2 className="pro-doc-title">진단서</h2>
          <hr className="pro-rule" />
          <div className="pro-row pro-row--doc">
            <span>환자</span>
            <b>산타 클로스 (만 1,753세)</b>
          </div>
          <p className="pro-disease">급성 염장 증후군</p>
          <p className="pro-note">원인 · 작년 이브, 커플 가정 1,224곳 연속 배달</p>
          <p className="pro-note">소견 · 커플 노출 시 즉시 재발</p>
          <hr className="pro-rule" />
          <motion.span
            className="pro-chip pro-chip--clinic"
            initial={{ scale: 2.2, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.7, type: 'spring', stiffness: 500, damping: 14 }}
          >
            북극의원 확인
          </motion.span>
        </motion.section>
        <Rise i={4}>
          <p className="pro-quote">산타: “커플… 그만…”</p>
        </Rise>
      </>
    ),
  },
  {
    body: (
      <>
        <Illust layers={S3} w={342} h={435} label="침대 옆에서 엘프 의사가 배달 금지 판정을 내린다" />
        <Rise>
          <p className="pro-head pro-head--md">올해 배달 금지 판정.</p>
        </Rise>
        <Rise i={1} className="pro-dialog">
          <p>엘프 의사: “올해 배달하다 커플을 보시면… 재발합니다.”</p>
          <p>산타: “그럼 선물은… 누가…?”</p>
        </Rise>
      </>
    ),
  },
  {
    body: (
      <>
        <Illust layers={S4} w={342} h={435} label="산타가 얼음주머니를 날리며 벌떡 일어난다" />
        <Rise>
          <p className="pro-head">
            커플을 봐도 멀쩡한
            <br />
            자를 찾아라!
          </p>
        </Rise>
        <Rise i={1}>
          <p className="pro-sub">산타가 마지막으로 내린 지시였다.</p>
        </Rise>
      </>
    ),
  },
  {
    light: true,
    body: (
      <div className="pro-landing">
        <p className="pro-mono pro-mono--blue">PROLOGUE  /  05 OF 05</p>
        <Rise i={0}>
          <span className="pro-chip pro-chip--hr">북극 인사팀 · 긴급 채용</span>
        </Rise>
        <Rise i={1}>
          <h1 className="pro-doc-title">임시 산타 구함</h1>
        </Rise>
        <Rise i={2}>
          <p className="pro-slogan">
            받을 사람이 없으면,
            <br />
            주는 사람이 되면 된다.
          </p>
        </Rise>
        <Rise i={3} className="pro-table">
          {ROWS.map(([k, v], i) => (
            <div key={k}>
              {i > 0 && <hr className="pro-rule pro-rule--cool" />}
              <div className="pro-row">
                <span>{k}</span>
                <b>{v}</b>
              </div>
            </div>
          ))}
        </Rise>
        <Rise i={4} className="pro-pass">
          인력난으로 전원 합격
        </Rise>
      </div>
    ),
  },
]

const LAST = STEPS.length - 1

export default function Intro() {
  const [step, setStep] = useState(0)
  const light = !!STEPS[step].light

  const finish = useCallback(() => {
    try {
      localStorage.setItem('introSeen', '1')
    } catch {
      /* 저장 실패는 무시 */
    }
    navigate('/')
  }, [])

  const next = useCallback(() => (step >= LAST ? finish() : setStep(step + 1)), [step, finish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return
      if (e.key === 'Enter' || e.key === ' ') {
        const t = e.target as HTMLElement | null
        if (t && t.tagName === 'BUTTON') return
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  return (
    <div className={`pro${light ? ' pro--light' : ''}`}>
      <div className="pro-inner">
        <header className="pro-nav">
          {step > 0 && (
            <button type="button" className="pro-back" onClick={() => setStep(step - 1)} aria-label="이전 장면">
              ‹
            </button>
          )}
          <span className="pro-brand">산타도 솔로야</span>
          {step < LAST ? (
            <button type="button" className="pro-skip" onClick={() => setStep(LAST)}>
              건너뛰기
            </button>
          ) : (
            <span className="pro-date">12.24 — 12.25</span>
          )}
        </header>

        <main className="pro-body">
          {!light && (
            <div className="pro-progress">
              <p className="pro-mono">{`PROLOGUE  /  ${String(step + 1).padStart(2, '0')} OF 05`}</p>
              <div className="pro-steps" aria-hidden>
                {STEPS.map((_, i) => (
                  <i key={i} className={i <= step ? 'is-on' : ''} />
                ))}
              </div>
            </div>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              className="pro-scene"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {STEPS[step].body}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="pro-foot">
          <button type="button" className="pro-cta" onClick={next}>
            {step >= LAST ? '임시 산타 지원하기' : '다음'}
          </button>
          {step >= LAST && <p className="pro-foot-note">로그인 없이 닉네임으로 지원해요.</p>}
        </footer>
      </div>
    </div>
  )
}
