import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/* 픽셀 스프라이트: 문자 격자 -> rect 도트 (같은 행의 같은 색은 하나로 합침) */
const PAL: Record<string, string> = {
  R: 'var(--red-20)',
  r: 'var(--red-10)',
  p: 'var(--red-50)',
  P: 'var(--red-40)',
  W: 'var(--white)',
  w: 'var(--gray-2)',
  G: 'var(--green-20)',
  g: 'var(--green-10)',
  L: 'var(--green-80)',
  l: 'var(--green-50)',
  Y: 'var(--gold-45)',
  y: 'var(--gold-30)',
  B: 'var(--gold-10)',
  O: 'var(--gold-20)',
  C: 'var(--gold-105)',
  c: 'var(--gold-80)',
  K: 'var(--gray-10)',
  k: 'var(--gray-8)',
  s: 'var(--gray-5)',
  t: 'var(--gray-3)',
}

function Grid({ rows, x = 0, y = 0 }: { rows: string[]; x?: number; y?: number }) {
  const out: ReactNode[] = []
  rows.forEach((row, j) => {
    let i = 0
    while (i < row.length) {
      const ch = row[i]
      if (ch === '.' || ch === ' ') {
        i++
        continue
      }
      let n = 1
      while (i + n < row.length && row[i + n] === ch) n++
      out.push(<rect key={`${j}-${i}`} x={x + i} y={y + j} width={n} height={1} style={{ fill: PAL[ch] }} />)
      i += n
    }
  })
  return <g>{out}</g>
}

function Rect({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) {
  return <rect x={x} y={y} width={w} height={h} style={{ fill: c }} />
}

const FB: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' }
const FB_BOTTOM: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: '50% 100%' }

const SANTA = [
  '......WW......',
  '.....WWWW.....',
  '....RRRRRR....',
  '...RRRRRRRR...',
  '..RRRRRRRRRR..',
  '..WWWWWWWWWW..',
  '..WppppppppW..',
  '..WpKppppKpW..',
  '..WPppppppPW..',
  '..WWWppppWWW..',
  '..WWWWKKWWWW..',
  '...WWWWWWWW...',
  '..RRWWWWWWRR..',
  '.RRRRRRRRRRRR.',
  '.RRRRRRRRRRRR.',
  '.KKKKKYYKKKKK.',
  '.RRRRRRRRRRRR.',
  '..RRRRRRRRRR..',
  '..KKK....KKK..',
  '.KKKK....KKKK.',
]

const ELF = [
  '....GG....',
  '...GGGG...',
  '...GGGG...',
  '..GGGGGG..',
  '.WWWWWWWW.',
  'pppppppppp',
  'pppKppKppp',
  '.pPppppPp.',
  '..ppKKpp..',
  '...RRRR...',
  '.WWWWWWWW.',
  '.WWkWWWWW.',
  '.WWkWWWWW.',
  '.WWkkWWWW.',
  '.WWWkYWWW.',
  '.WWWWWWWW.',
  '.WWWWWWWW.',
  '..GG..GG..',
  '..GG..GG..',
  '.KKK..KKK.',
]

const STOP = [
  '...RRRRRR...',
  '..RRRRRRRR..',
  '.RRRRRRRRRR.',
  'RRWWWWWWWWRR',
  'RRWWWWWWWWRR',
  '.RRRRRRRRRR.',
  '..RRRRRRRR..',
  '...RRRRRR...',
]

const ICE = [
  '..YYYY..',
  '.LLLLLL.',
  'LLllllLL',
  'LLLLLLLL',
  '.LLLLLL.',
  '..LLLL..',
]

const SPARK = ['..Y..', '.YWY.', 'YWWWY', '.YWY.', '..Y..']

function Sparkle({ x, y, delay = 0, size = 1 }: { x: number; y: number; delay?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <motion.g
        style={FB}
        animate={{ scale: [0.2, 1.2, 0.2], opacity: [0, 1, 0], rotate: [0, 45, 90] }}
        transition={{ duration: 1.6, repeat: Infinity, delay, ease: 'easeInOut' }}
      >
        <Grid rows={SPARK} />
      </motion.g>
    </g>
  )
}

function Svg({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      className="intro-svg"
      viewBox="0 0 64 48"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      {children}
    </svg>
  )
}

function Room({ children }: { children?: ReactNode }) {
  return (
    <g>
      <Rect x={0} y={0} w={64} h={34} c="var(--gold-100)" />
      <Rect x={0} y={28} w={64} h={6} c="var(--gold-80)" />
      <Rect x={0} y={34} w={64} h={14} c="var(--gold-20)" />
      {[37, 41, 45].map((yy) => (
        <Rect key={yy} x={0} y={yy} w={64} h={1} c="var(--gold-30)" />
      ))}
      {/* 가랜드 */}
      {Array.from({ length: 16 }).map((_, i) => (
        <Rect
          key={i}
          x={i * 4 + 1}
          y={i % 2 ? 2 : 1}
          w={2}
          h={2}
          c={['var(--red-20)', 'var(--green-20)', 'var(--gold-45)'][i % 3]}
        />
      ))}
      {/* 창문 */}
      <Rect x={44} y={5} w={14} h={13} c="var(--gold-10)" />
      <Rect x={45} y={6} w={12} h={11} c="var(--green-80)" />
      <Rect x={50} y={6} w={1} h={11} c="var(--gold-10)" />
      <Rect x={45} y={11} w={12} h={1} c="var(--gold-10)" />
      {[
        [46, 7],
        [53, 8],
        [47, 13],
        [55, 14],
        [52, 15],
      ].map(([a, b]) => (
        <Rect key={`${a}${b}`} x={a} y={b} w={1} h={1} c="var(--white)" />
      ))}
      {children}
    </g>
  )
}

function Bed() {
  return (
    <g>
      <Rect x={2} y={19} w={3} h={20} c="var(--gold-10)" />
      <Rect x={59} y={26} w={3} h={13} c="var(--gold-10)" />
      <Rect x={2} y={34} w={60} h={5} c="var(--gold-10)" />
      <Rect x={3} y={39} w={2} h={3} c="var(--gold-10)" />
      <Rect x={57} y={39} w={2} h={3} c="var(--gold-10)" />
      <Rect x={5} y={26} w={13} h={7} c="var(--white)" />
      <Rect x={5} y={32} w={13} h={1} c="var(--gray-2)" />
      <Rect x={16} y={27} w={43} h={8} c="var(--red-20)" />
      <Rect x={16} y={27} w={43} h={2} c="var(--white)" />
      {[20, 26, 32, 38, 44, 50, 56].map((xx) => (
        <Rect key={xx} x={xx} y={31} w={2} h={2} c="var(--gold-45)" />
      ))}
      <Rect x={16} y={34} w={43} h={1} c="var(--red-10)" />
    </g>
  )
}

function LyingSanta({ pack = true }: { pack?: boolean }) {
  return (
    <g>
      {/* 모자 */}
      <Rect x={7} y={14} w={9} h={4} c="var(--red-20)" />
      <Rect x={6} y={16} w={11} h={2} c="var(--red-20)" />
      <Rect x={4} y={16} w={3} h={3} c="var(--white)" />
      {/* 얼굴 */}
      <Rect x={7} y={18} w={9} h={8} c="var(--red-50)" />
      <Rect x={7} y={18} w={9} h={1} c="var(--white)" />
      <Rect x={9} y={21} w={2} h={1} c="var(--gray-10)" />
      <Rect x={13} y={21} w={2} h={1} c="var(--gray-10)" />
      <Rect x={8} y={23} w={2} h={1} c="var(--red-30)" />
      <Rect x={14} y={23} w={2} h={1} c="var(--red-30)" />
      {/* 수염 */}
      <Rect x={7} y={25} w={9} h={5} c="var(--white)" />
      <Rect x={9} y={30} w={5} h={1} c="var(--white)" />
      {/* 체온계 */}
      <Rect x={12} y={24} w={9} h={1} c="var(--gray-3)" />
      <Rect x={20} y={24} w={2} h={1} c="var(--red-20)" />
      {pack && (
        <motion.g
          style={FB}
          animate={{ y: [0, -1, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Grid rows={ICE} x={8} y={15} />
        </motion.g>
      )}
    </g>
  )
}

/* 컷1: 침대에 누운 산타 */
export function Scene1() {
  return (
    <Svg label="얼음주머니를 올리고 체온계를 문 채 누워 있는 산타">
      <Room />
      <Bed />
      <LyingSanta />
      {[0, 0.7, 1.4].map((d, i) => (
        <motion.rect
          key={i}
          x={18 + i * 2}
          y={19}
          width={1}
          height={2}
          style={{ fill: 'var(--green-50)' }}
          animate={{ y: [19, 30], opacity: [0, 1, 0] }}
          transition={{ duration: 1.3, repeat: Infinity, delay: d }}
        />
      ))}
      {/* 열 올라오는 김 */}
      {[26, 30, 34].map((xx, i) => (
        <motion.rect
          key={xx}
          x={xx}
          y={24}
          width={1}
          height={3}
          style={{ fill: 'var(--red-40)' }}
          animate={{ y: [24, 12], opacity: [0, 0.9, 0], x: [xx, xx + (i % 2 ? 2 : -2)] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6 }}
        />
      ))}
    </Svg>
  )
}

/* 컷2: 진단서 (도장은 Intro.tsx에서 공용 Stamp를 겹침) */
export function Scene2() {
  return (
    <Svg label="날아와 펼쳐지는 진단서">
      <Rect x={0} y={0} w={64} h={48} c="var(--green-10)" />
      {Array.from({ length: 8 }).map((_, i) => (
        <Rect key={i} x={i * 9 + 2} y={(i * 7) % 40} w={1} h={1} c="var(--white)" />
      ))}
      <motion.g
        style={FB}
        initial={{ x: -50, y: -24, rotate: -50, scale: 0.3, opacity: 0 }}
        animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 12, mass: 0.9 }}
      >
        <Rect x={19} y={6} w={30} h={40} c="var(--green-5)" />
        <Rect x={17} y={4} w={30} h={40} c="var(--gray-5)" />
        <Rect x={18} y={5} w={28} h={38} c="var(--gold-105)" />
        <Rect x={29} y={7} w={4} h={10} c="var(--red-20)" />
        <Rect x={26} y={10} w={10} h={4} c="var(--red-20)" />
        {[20, 23, 26, 29, 32, 35].map((yy, i) => (
          <Rect key={yy} x={21} y={yy} w={i % 2 ? 18 : 22} h={1} c="var(--gray-3)" />
        ))}
        <Rect x={21} y={39} w={10} h={1} c="var(--gray-6)" />
      </motion.g>
      <Sparkle x={6} y={8} />
      <Sparkle x={54} y={14} delay={0.6} />
      <Sparkle x={10} y={36} delay={1.1} size={0.8} />
    </Svg>
  )
}

/* 컷3: 엘프 의사의 배달 금지 판정 */
export function Scene3() {
  return (
    <Svg label="침대 옆에서 배달 금지를 선언하는 엘프 의사">
      <Room />
      <Bed />
      <LyingSanta pack={false} />
      <motion.g
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 13 }}
      >
        <motion.g
          style={FB_BOTTOM}
          animate={{ scaleY: [1, 0.94, 1], scaleX: [1, 1.04, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Grid rows={ELF} x={42} y={26} />
          <Rect x={52} y={31} w={5} h={2} c="var(--red-50)" />
        </motion.g>
        <motion.g
          style={FB}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: [0, 1.25, 0.95, 1], rotate: [-30, 10, -6, 0] }}
          transition={{ delay: 0.5, duration: 0.7 }}
        >
          <motion.g
            style={FB_BOTTOM}
            animate={{ rotate: [-7, 7, -7] }}
            transition={{ delay: 1.2, duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Rect x={57} y={22} w={1} h={10} c="var(--gold-10)" />
            <Grid rows={STOP} x={52} y={14} />
          </motion.g>
        </motion.g>
      </motion.g>
      <Sparkle x={36} y={8} delay={0.3} />
    </Svg>
  )
}

/* 컷4: 벌떡 일어나 얼음주머니를 날리는 산타 */
export function Scene4() {
  return (
    <Svg label="얼음주머니를 날리며 벌떡 일어나는 산타">
      <Room />
      <Bed />
      {/* 방사선 */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.rect
          key={i}
          x={31}
          y={4}
          width={2}
          height={6}
          style={{ fill: 'var(--gold-45)', transformBox: 'fill-box', transformOrigin: '50% 500%', rotate: -75 + i * 30 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.4, 1] }}
          transition={{ delay: 0.35, duration: 0.7 }}
        />
      ))}
      <motion.g
        style={FB_BOTTOM}
        initial={{ scaleX: 1.3, scaleY: 0.45, y: 6 }}
        animate={{ scaleX: [1.3, 0.8, 1.12, 0.96, 1], scaleY: [0.45, 1.35, 0.88, 1.05, 1], y: [6, -9, 0, 0, 0] }}
        transition={{ duration: 0.9, times: [0, 0.3, 0.55, 0.8, 1], ease: 'easeOut' }}
      >
        <Grid rows={SANTA} x={25} y={22} />
        <Rect x={38} y={29} w={2} h={7} c="var(--red-20)" />
        <Rect x={37} y={26} w={4} h={3} c="var(--red-50)" />
        <Rect x={24} y={34} w={2} h={5} c="var(--red-20)" />
      </motion.g>
      <motion.g
        style={FB}
        initial={{ opacity: 0 }}
        animate={{ x: [0, 10, 24], y: [0, -20, -34], rotate: [0, 420, 960], opacity: [0, 1, 1, 0] }}
        transition={{ delay: 0.35, duration: 1.5, ease: 'easeOut', times: [0, 0.4, 1] }}
      >
        <Grid rows={ICE} x={34} y={20} />
      </motion.g>
      <Sparkle x={20} y={14} delay={0.8} />
      <Sparkle x={46} y={20} delay={1.2} />
      <Sparkle x={8} y={22} delay={0.4} size={0.8} />
    </Svg>
  )
}

/* 컷5: 채용 공고문이 날아와 압정으로 붙는다 */
export function Scene5() {
  return (
    <Svg label="게시판에 압정으로 붙는 임시 산타 구함 공고문">
      <Rect x={0} y={0} w={64} h={48} c="var(--green-10)" />
      <Rect x={4} y={2} w={56} h={44} c="var(--gold-10)" />
      <Rect x={6} y={4} w={52} h={40} c="var(--gold-30)" />
      {[
        [9, 7],
        [50, 9],
        [12, 38],
        [52, 36],
        [46, 21],
        [8, 22],
      ].map(([a, b]) => (
        <Rect key={`${a}-${b}`} x={a} y={b} w={1} h={1} c="var(--gold-20)" />
      ))}
      <motion.g
        style={FB}
        initial={{ x: -52, y: 14, rotate: -40, scale: 0.35, opacity: 0 }}
        animate={{ x: 0, y: 0, rotate: [-40, 10, -3, 0], scale: [0.35, 1.08, 0.98, 1], opacity: 1 }}
        transition={{ duration: 0.9, times: [0, 0.6, 0.85, 1], ease: 'easeOut' }}
      >
        <Rect x={18} y={7} w={32} h={34} c="var(--gold-20)" />
        <Rect x={16} y={6} w={32} h={34} c="var(--gold-105)" />
        <Rect x={16} y={6} w={32} h={6} c="var(--red-20)" />
        {[15, 18, 21, 24, 27].map((yy, i) => (
          <Rect key={yy} x={19} y={yy} w={i % 2 ? 20 : 25} h={1} c="var(--gray-3)" />
        ))}
        <Rect x={21} y={31} w={22} h={5} c="var(--green-20)" />
        <Rect x={22} y={32} w={20} h={1} c="var(--green-30)" />
      </motion.g>
      <motion.g
        style={FB_BOTTOM}
        initial={{ y: -26, opacity: 0, scaleY: 1.3 }}
        animate={{ y: [-26, 0, 0, 0], opacity: [0, 1, 1, 1], scaleY: [1.3, 0.55, 1.2, 1], scaleX: [0.8, 1.35, 0.9, 1] }}
        transition={{ delay: 0.9, duration: 0.5, times: [0, 0.55, 0.8, 1], ease: 'easeOut' }}
      >
        <Rect x={30} y={4} w={4} h={4} c="var(--red-20)" />
        <Rect x={30} y={4} w={1} h={1} c="var(--red-50)" />
        <Rect x={31} y={8} w={2} h={1} c="var(--gray-5)" />
      </motion.g>
      <Sparkle x={4} y={4} delay={1.4} />
      <Sparkle x={54} y={36} delay={1.8} />
      <Sparkle x={52} y={6} delay={1.1} size={0.8} />
    </Svg>
  )
}
