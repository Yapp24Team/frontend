import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { navigate } from '../../lib/router'
import { Snow, Stamp, FadeSlide } from '../../components/motion'
import { Scene1, Scene2, Scene3, Scene4, Scene5 } from './art'
import './intro.css'

type Kind = 'normal' | 'title' | 'hot' | 'santa' | 'elf'
type Line = { text: string; kind?: Kind }
type Cut = { lines: Line[]; scene: ReactNode }

const CUTS: Cut[] = [
  {
    scene: (
      <>
        <Scene1 />
        <motion.div
          className="intro-temp"
          initial={{ scale: 0, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: -4, opacity: 1 }}
          transition={{ delay: 1.2, type: 'spring', stiffness: 300, damping: 10 }}
        >
          <motion.span
            animate={{ opacity: [1, 0.25, 1], scale: [1, 1.12, 1] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          >
            39.9℃
          </motion.span>
        </motion.div>
      </>
    ),
    lines: [
      { text: '크리스마스 이브 아침, 북극.' },
      { text: '…산타가 쓰러졌다.' },
      { text: '39.9℃', kind: 'hot' },
    ],
  },
  {
    scene: (
      <>
        <Scene2 />
        <div className="intro-stamp">
          <Stamp text="북극의원" color="red" delay={1.3} />
        </div>
      </>
    ),
    lines: [
      { text: '진단서', kind: 'title' },
      { text: '환자: 산타 클로스 (만 1,753세)' },
      { text: '병명: 급성 염장 증후군' },
      { text: '원인: 작년 이브, 커플 가정 1,224곳 연속 배달' },
      { text: '소견: 커플 노출 시 즉시 재발' },
      { text: '커플… 그만…', kind: 'santa' },
    ],
  },
  {
    scene: <Scene3 />,
    lines: [
      { text: '올해 배달 금지 판정.', kind: 'title' },
      { text: '올해 배달하다 커플을 보시면… 재발합니다.', kind: 'elf' },
      { text: '그럼 선물은… 누가…?', kind: 'santa' },
    ],
  },
  {
    scene: <Scene4 />,
    lines: [{ text: '커플을 봐도 멀쩡한 자를 찾아라!', kind: 'hot' }],
  },
  {
    scene: (
      <>
        <Scene5 />
        <div className="intro-notice-title">임시 산타 구함</div>
      </>
    ),
    lines: [
      { text: '임시 산타 구함', kind: 'title' },
      { text: '근무일: 12월 24~25일 (산타 병가 기간)' },
      { text: '근무지: 방구석(재택)' },
      { text: '자격: 염장 면역 보유자' },
      { text: '우대: 커플 사진에 무반응 가능자' },
      { text: '인력난으로 전원 합격', kind: 'hot' },
    ],
  },
]

const WHO: Record<string, string> = { santa: '산타', elf: '엘프 의사' }

export default function Intro() {
  const [cut, setCut] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const [chars, setChars] = useState(0)
  const finished = useRef(false)

  const lines = CUTS[cut].lines
  const allShown = lineIdx >= lines.length

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    try {
      localStorage.setItem('introSeen', '1')
    } catch {
      /* 저장 실패는 무시 */
    }
    navigate('/')
  }, [])

  useEffect(() => {
    if (allShown) return
    const line = lines[lineIdx]
    let t: number
    if (chars < line.text.length) {
      t = window.setTimeout(() => setChars((c) => c + 1), lineIdx === 0 && chars === 0 ? 450 : 38)
    } else {
      t = window.setTimeout(() => {
        setLineIdx((i) => i + 1)
        setChars(0)
      }, 420)
    }
    return () => window.clearTimeout(t)
  }, [allShown, lines, lineIdx, chars])

  const onTap = useCallback(() => {
    if (!allShown) {
      setLineIdx(lines.length)
      setChars(0)
      return
    }
    if (cut >= CUTS.length - 1) {
      finish()
      return
    }
    setCut((c) => c + 1)
    setLineIdx(0)
    setChars(0)
  }, [allShown, lines.length, cut, finish])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onTap()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onTap])

  return (
    <div className="intro" onClick={onTap}>
      <Snow />
      <button
        type="button"
        className="intro-skip"
        onClick={(e) => {
          e.stopPropagation()
          finish()
        }}
      >
        건너뛰기
      </button>

      <div className="intro-inner">
        <div className="intro-frame">
          <FadeSlide k={`cut-${cut}`}>
            <div className="intro-scene">{CUTS[cut].scene}</div>
          </FadeSlide>
        </div>

        <div className="intro-caption">
          {lines.map((l, i) => {
            if (i > lineIdx) return null
            const text = i < lineIdx ? l.text : l.text.slice(0, chars)
            const typing = i === lineIdx && !allShown
            const kind = l.kind ?? 'normal'
            if (kind === 'santa' || kind === 'elf') {
              return (
                <div key={`${cut}-${i}`} className={`intro-say intro-say--${kind}`}>
                  <span className="intro-say__who">{WHO[kind]}</span>
                  <span className="intro-say__bubble">
                    {text}
                    {typing && <i className="intro-caret" />}
                  </span>
                </div>
              )
            }
            return (
              <p key={`${cut}-${i}`} className={`intro-line intro-line--${kind}`}>
                {text}
                {typing && <i className="intro-caret" />}
              </p>
            )
          })}
        </div>

        <div className="intro-foot">
          <motion.span
            className="intro-hint"
            animate={{ opacity: allShown ? [1, 0.3, 1] : 0 }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            {cut >= CUTS.length - 1 ? '화면을 탭해서 지원하러 가기' : '화면을 탭하세요'}
          </motion.span>
          <div className="intro-dots" aria-label={`${cut + 1} / ${CUTS.length}`}>
            {CUTS.map((_, i) => (
              <motion.span
                key={i}
                className={`intro-dot${i === cut ? ' is-on' : i < cut ? ' is-done' : ''}`}
                animate={{ scale: i === cut ? [1, 1.35, 1] : 1 }}
                transition={{ duration: 0.5 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
