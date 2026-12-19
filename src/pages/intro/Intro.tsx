import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Snow } from '../../components/motion'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import './intro.css'

// 프롤로그: 산타를 구하라
// 새 픽셀 캐릭터(Figma "솔로의 조건")를 배경 + 캐릭터 + 대사창 구성으로 보여준다.
// 1~4장은 산타의 침실, 5장은 북극 마을의 구인공고.

type Who = '산타' | '엘프 의사' | null // null = 해설
type Beat = { who: Who; text: string }

const SCENES: Beat[][] = [
  [
    { who: null, text: '크리스마스 이브 아침, 북극.' },
    { who: null, text: '…산타가 쓰러졌다.' },
  ],
  [
    { who: null, text: '진단명은 급성 염장 증후군.\n작년 이브, 커플 가정 1,224곳을 연속 배달한 탓이다.' },
    { who: '산타', text: '커플… 그만…' },
  ],
  [
    { who: '엘프 의사', text: '올해 배달은 금지입니다.\n커플을 보시면… 재발합니다.' },
    { who: '산타', text: '그럼 선물은… 누가…?' },
  ],
  [
    { who: '산타', text: '커플을 봐도 멀쩡한 자를 찾아라!' },
    { who: null, text: '산타가 마지막으로 내린 지시였다.' },
  ],
]
const POSTER = SCENES.length
const TOTAL = SCENES.length + 1

const ROWS: [string, string][] = [
  ['근무일', '12월 24~25일 (산타 병가 기간)'],
  ['근무지', '방구석(재택)'],
  ['자격', '염장 면역 보유자'],
  ['우대', '커플 사진에 무반응 가능자'],
]

const PRELOAD = [
  '/pixel/bg/bedroom.webp',
  '/pixel/bg/village.webp',
  '/pixel/gif/santa-thermo.gif',
  '/pixel/gif/santa-wakeup.gif',
  '/pixel/char/elf-doctor.webp',
  '/pixel/char/santa-gift.webp',
  '/pixel/card/diagnosis.webp',
  '/pixel/card/poster.webp',
]

const pop = { type: 'spring', stiffness: 320, damping: 18 } as const

/** GIF 캐릭터. 동작 줄이기를 켠 기기에서는 정지 그림을 보여준다 */
function Gif({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/pixel/gif/${name}-still.png`} />
      <img src={`/pixel/gif/${name}.gif`} alt={alt} draggable={false} />
    </picture>
  )
}

/** 한 글자씩 나타나는 대사. 전체 글을 미리 깔아 두어 줄바꿈과 높이가 흔들리지 않는다 */
function Typed({ text, shown }: { text: string; shown: number }) {
  return (
    <p className="st-text">
      {text.slice(0, shown)}
      <span className="st-text__rest">{text.slice(shown)}</span>
    </p>
  )
}

/** 1~4장의 무대. 침실은 계속 두고 장면마다 인물만 바뀐다 */
function Bedroom({ scene, who }: { scene: number; who: Who }) {
  return (
    <div className={`st-set st-set--${scene + 1}`}>
      <img className="st-bg" src="/pixel/bg/bedroom.webp" alt="" draggable={false} />

      {scene === 3 ? (
        <>
          <div className="st-burst" aria-hidden />
          <div className="st-santa st-santa--up">
            <Gif name="santa-wakeup" alt="얼음주머니를 날리며 벌떡 일어난 산타" />
          </div>
        </>
      ) : (
        <div className={`st-santa${scene === 2 && who === '산타' ? ' is-talking' : ''}`}>
          <Gif name="santa-thermo" alt="얼음주머니를 얹고 체온계를 문 채 앓아누운 산타" />
        </div>
      )}
      {/* 이불을 한 겹 더 덮어 산타가 침대 안에 누운 것처럼 보이게 한다 */}
      <img className="st-bg st-quilt" src="/pixel/bg/bedroom.webp" alt="" draggable={false} />

      <AnimatePresence>
        {scene === 2 && (
          <motion.div
            key="elf"
            className="st-elf"
            initial={{ x: '-90%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={pop}
          >
            <img
              className={who === '엘프 의사' ? 'is-talking' : ''}
              src="/pixel/char/elf-doctor.webp"
              alt="차트를 든 엘프 의사"
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Fever() {
  return (
    <motion.div
      className="st-fever"
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ opacity: 0 }}
      transition={{ ...pop, delay: 0.35 }}
    >
      <img src="/pixel/prop/thermometer.webp" alt="" draggable={false} />
      <span>39.9℃</span>
    </motion.div>
  )
}

function Diagnosis() {
  return (
    <motion.div
      className="st-dim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="st-card st-card--diagnosis"
        initial={{ y: '-60%', rotate: -10 }}
        animate={{ y: 0, rotate: -2 }}
        transition={pop}
      >
        <img src="/pixel/card/diagnosis.webp" alt="" draggable={false} />
        <div className="st-diag-name">
          <small>북극의원 진단서</small>
          <b>급성 염장 증후군</b>
        </div>
        <ul className="st-diag-list">
          <li>커플 1,224곳 배달</li>
          <li>염장 과다 노출</li>
          <li>커플 보면 재발</li>
        </ul>
      </motion.div>
    </motion.div>
  )
}

/** 5장: 북극 마을에 붙은 구인공고 */
function Poster() {
  return (
    <>
      <div className="st-set">
        <img className="st-bg" src="/pixel/bg/village.webp" alt="" draggable={false} />
      </div>
      <div className="st-snow" aria-hidden>
        <Snow />
      </div>
      <div className="st-poster">
        <motion.img
          className="st-logo-big"
          src="/pixel/logo.webp"
          alt="솔로의 조건"
          draggable={false}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={pop}
        />
        <motion.div
          className="st-card st-card--poster"
          initial={{ y: -40, rotate: 5, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ ...pop, delay: 0.15 }}
        >
          <img src="/pixel/card/poster.webp" alt="" draggable={false} />
          <div className="st-job">
            <h1>임시 산타 구함</h1>
            <dl>
              {ROWS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <motion.span
            className="st-pass"
            initial={{ scale: 2.4, opacity: 0, rotate: -24 }}
            animate={{ scale: 1, opacity: 1, rotate: -10 }}
            transition={{ type: 'spring', stiffness: 520, damping: 16, delay: 0.75 }}
          >
            인력난으로 전원 합격
          </motion.span>
        </motion.div>
        <div className="st-crew">
          <img src="/pixel/char/santa-gift.webp" alt="반쪽 선물을 든 산타" draggable={false} />
          <img src="/pixel/char/elf-doctor.webp" alt="차트를 든 엘프 의사" draggable={false} />
        </div>
      </div>
    </>
  )
}

function Choice({ children, onClick, className = '' }: { children: ReactNode; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`px st-btn ${className}`} onClick={onClick}>
      <span>{children}</span>
    </button>
  )
}

export default function Intro() {
  const reduce = useReducedMotion()
  const [at, setAt] = useState({ scene: 0, beat: 0 })
  const [shown, setShown] = useState(0)

  const { scene, beat } = at
  const isPoster = scene === POSTER
  const line = isPoster ? null : SCENES[scene][beat]
  const length = line?.text.length ?? 0
  const typing = !reduce && shown < length

  const go = useCallback((s: number, b = 0) => {
    setShown(0)
    setAt({ scene: s, beat: b })
  }, [])

  useEffect(() => {
    if (!typing) return
    const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 260 : 42)
    return () => window.clearTimeout(t)
  }, [typing, shown, at])

  useEffect(() => {
    for (const src of PRELOAD) new Image().src = src
  }, [])

  const finish = () => {
    try {
      localStorage.setItem('introSeen', '1')
    } catch {
      /* 저장 실패는 무시 */
    }
    navigate(paths.home, true)
  }

  // 글이 나오는 중에 누르면 끝까지 보여주고, 다 나온 뒤 누르면 다음 대사로
  const next = () => {
    if (isPoster) return
    if (typing) setShown(length)
    else if (beat + 1 < SCENES[scene].length) go(scene, beat + 1)
    else go(scene + 1)
  }

  const overlay = useMemo(() => (scene === 0 ? <Fever key="fever" /> : scene === 1 ? <Diagnosis key="diag" /> : null), [scene])

  // 엔터와 스페이스로도 넘긴다. 버튼에 포커스가 있으면 버튼 자체 동작에 맡긴다
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return
      if (e.key !== 'Enter' && e.key !== ' ') return
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return
      e.preventDefault()
      if (isPoster) finish()
      else next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="st">
      <main className="st-frame">
        <AnimatePresence initial={false}>
          <motion.div
            key={isPoster ? 'village' : 'bedroom'}
            className="st-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={next}
          >
            {isPoster ? <Poster /> : <Bedroom scene={scene} who={line?.who ?? null} />}
            <AnimatePresence>{overlay}</AnimatePresence>
          </motion.div>
        </AnimatePresence>

        <header className="st-top">
          {!isPoster && <img className="st-logo" src="/pixel/logo.webp" alt="솔로의 조건" draggable={false} />}
          <div className="st-top__right">
            <span className="px st-badge">
              <span>
                프롤로그 {scene + 1}/{TOTAL}
              </span>
            </span>
            {!isPoster && (
              <button type="button" className="st-skip" onClick={() => go(POSTER)}>
                건너뛰기
              </button>
            )}
          </div>
        </header>

        <footer className="st-bottom">
          {line && (
            <div className="st-dialog" onClick={next}>
              {line.who && (
                <span className={`px st-name${line.who === '엘프 의사' ? ' st-name--elf' : ''}`}>
                  <span>{line.who}</span>
                </span>
              )}
              <div className="px st-box">
                <Typed text={line.text} shown={typing ? shown : length} />
                {!typing && <i className="st-arrow" aria-hidden />}
              </div>
            </div>
          )}
          <div className="st-actions">
            {scene > 0 && (
              <button
                type="button"
                className="px st-btn st-btn--back"
                aria-label="이전 장면"
                onClick={() => go(scene - 1)}
              >
                <span>‹</span>
              </button>
            )}
            {isPoster ? (
              <Choice className="st-btn--main" onClick={finish}>
                임시 산타 지원하기
              </Choice>
            ) : (
              <Choice onClick={next}>다음</Choice>
            )}
          </div>
        </footer>
      </main>
    </div>
  )
}
