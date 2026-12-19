// 픽셀 아트 일러스트 (인라인 SVG, rect 그리드). export 이름과 props 는 계약 그대로.
import { useId, type ReactElement } from 'react'
import type { GiftType, Rarity, Tier } from '../../lib/types'
import { ArtSvg, Dots, Pix, Spark, type Pal } from './pix'

type Size = { size?: number }

/* ------------------------------ 산타 마스코트 ------------------------------ */

const SANTA_PAL: Pal = {
  R: 'var(--red-20)',
  r: 'var(--red-10)',
  W: 'var(--white)',
  w: 'var(--gray-2)',
  S: 'var(--red-60)',
  P: 'var(--red-40)',
  B: 'var(--gold-10)',
  Y: 'var(--gold-45)',
}

const SANTA_BASE = [
  '......wWWw......',
  '.....RRRRRR.....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '..wWWWWWWWWWWw..',
  '..wSSSSSSSSSSw..',
  '..wSSSSSSSSSSw..',
  '..wSPSSSSSSPSw..',
  '..wWWSSSSSSWWw..',
  '..wWWWWWWWWWWw..',
  '...wWWWWWWWWw...',
  '....wwwwwwww....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '...rrrrYYrrrr...',
  '...RRRRRRRRRR...',
  '....BBB..BBB....',
  '...BBBB..BBBB...',
]

type Mood = 'idle' | 'happy' | 'sad' | 'wink' | 'shock'
const K = 'var(--gray-10)'

function SantaFace({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'happy':
      return (
        <>
          <Dots color={K} cells={[[5, 6], [6, 6], [4, 7], [7, 7], [9, 6], [10, 6], [8, 7], [11, 7]]} />
          <Dots color="var(--red-20)" cells={[[6, 9], [7, 9], [8, 9], [9, 9], [7, 10], [8, 10]]} />
          <Spark x={1} y={3} delay={0} />
          <Spark x={14} y={2} delay={0.4} />
          <Spark x={15} y={9} delay={0.8} color="var(--red-40)" />
        </>
      )
    case 'sad':
      return (
        <>
          <Dots color={K} cells={[[5, 6], [5, 7], [10, 6], [10, 7], [4, 5], [5, 5], [10, 5], [11, 5]]} />
          <Dots color="var(--gray-6)" cells={[[7, 9], [8, 9]]} />
          <g className="a-tear">
            <Dots color="var(--green-50)" cells={[[5, 8], [5, 9]]} />
          </g>
        </>
      )
    case 'wink':
      return (
        <>
          <Dots color={K} cells={[[5, 6], [5, 7], [9, 7], [10, 7], [11, 6]]} />
          <Dots color="var(--red-20)" cells={[[7, 9], [8, 9]]} />
          <Spark x={14} y={4} delay={0.2} />
        </>
      )
    case 'shock':
      return (
        <>
          <Dots color={K} cells={[[5, 6], [6, 6], [5, 7], [6, 7], [9, 6], [10, 6], [9, 7], [10, 7]]} />
          <Dots color={K} cells={[[7, 9], [8, 9], [7, 10], [8, 10]]} />
          <Dots color="var(--gold-45)" cells={[[1, 4], [14, 4]]} />
        </>
      )
    default:
      return (
        <>
          <g className="a-eyes">
            <Dots color={K} cells={[[5, 6], [5, 7], [10, 6], [10, 7]]} />
          </g>
          <Dots color="var(--red-20)" cells={[[7, 9], [8, 9]]} />
        </>
      )
  }
}

export function SantaMascot({ size = 96, mood = 'idle' }: Size & { mood?: Mood }) {
  return (
    <ArtSvg w={16} h={18} size={size} className={`art-santa art-santa--${mood}`} label="솔로 산타">
      <Pix grid={SANTA_BASE} pal={SANTA_PAL} />
      <SantaFace mood={mood} />
    </ArtSvg>
  )
}

/* -------------------------------- 선물 상자 -------------------------------- */

const GIFT_GRID = [
  '....YYY..YYY....',
  '...YY.YYYY.YY...',
  '....YYYYYYYY....',
  '.BBBBBBYYBBBBBB.',
  '.BBBBBBYYBBBBBB.',
  '.DDDDDDyyDDDDDD.',
  '..LBBBBYYBBBBD..',
  '..LBBBBYYBBBBD..',
  '..LBBBBYYBBBBD..',
  '..YYYYYYYYYYYY..',
  '..YYYYYYYYYYYY..',
  '..LBBBBYYBBBBD..',
  '..LBBBBYYBBBBD..',
  '..LBBBBYYBBBBD..',
  '..DDDDDDDDDDDD..',
  '................',
]

const GIFT_PAL: Record<Rarity, Pal> = {
  흔함: { B: 'var(--green-20)', D: 'var(--green-10)', L: 'var(--green-30)', Y: 'var(--gold-45)', y: 'var(--gold-30)' },
  희귀: { B: 'var(--red-20)', D: 'var(--red-10)', L: 'var(--red-40)', Y: 'var(--gold-45)', y: 'var(--gold-30)' },
  전설: { B: 'var(--gold-45)', D: 'var(--gold-30)', L: 'var(--gold-80)', Y: 'var(--red-20)', y: 'var(--red-10)' },
}

function cutGrid(side: 'left' | 'right'): string[] {
  return GIFT_GRID.map((row, y) => {
    if (side === 'left') {
      const edge = row[7] !== '.' && y % 2 === 0 ? 'c' : '.'
      return row.slice(0, 8) + edge + '.'.repeat(7)
    }
    const edge = row[8] !== '.' && y % 2 === 1 ? 'c' : '.'
    return '.'.repeat(7) + edge + row.slice(8)
  })
}

export function GiftIcon({
  size = 48,
  rarity = '흔함',
  half = 'full',
}: Size & { rarity?: Rarity; half?: 'left' | 'right' | 'full' }) {
  const pal: Pal = { ...GIFT_PAL[rarity], c: 'var(--gold-80)' }
  const grid = half === 'full' ? GIFT_GRID : cutGrid(half)
  const cls = half === 'right' ? 'a-float-b' : 'a-float'
  return (
    <ArtSvg w={16} h={16} size={size} label={`${rarity} 선물`}>
      <g className={cls}>
        <Pix grid={grid} pal={pal} />
      </g>
      {rarity === '전설' && (
        <g className="a-rot">
          <Spark x={1} y={1} delay={0} />
          <Spark x={14} y={2} delay={0.5} />
          <Spark x={2} y={13} delay={0.9} />
          <Spark x={14} y={13} delay={0.3} />
        </g>
      )}
    </ArtSvg>
  )
}

/* ---------------------------------- 동상 ---------------------------------- */

const STATUE_GRID = [
  '.......WW.......',
  '......HHHH......',
  '.....HHGHHH.....',
  '....HHHHHHHH....',
  '....WWWWWWWW....',
  '....WFFFFFFW....',
  '....WFKFFKFW....',
  '....WWFFFFWW....',
  '....WWWWWWWW....',
  '.....WWWWWW.....',
  '....BBBBBBBB....',
  '...BBGBBBBBBB...',
  '...DDDDDDDDDD...',
  '...BBBBBBBGBB...',
  '...BGBBBBBBBB...',
  '....DD....DD....',
  '..pppppppppppp..',
  '.PPPPPPPPPPPPPP.',
  '.PPPLLLLLLLLPPP.',
  '.pppppppppppppp.',
]

const STATUE_PAL: Record<Tier, Pal> = {
  눈사람: {
    H: 'var(--red-20)', W: 'var(--white)', F: 'var(--gray-1)', B: 'var(--white)', D: 'var(--green-20)',
    K: 'var(--gray-10)', P: 'var(--gray-1)', p: 'var(--gray-3)', L: 'var(--green-80)', G: 'var(--gray-2)',
  },
  나무: {
    H: 'var(--gold-10)', W: 'var(--gold-30)', F: 'var(--gold-60)', B: 'var(--gold-20)', D: 'var(--gold-10)',
    K: 'var(--gray-10)', P: 'var(--gold-20)', p: 'var(--gold-10)', L: 'var(--gold-80)', G: 'var(--gold-10)',
  },
  돌: {
    H: 'var(--gray-6)', W: 'var(--gray-3)', F: 'var(--gray-4)', B: 'var(--gray-5)', D: 'var(--gray-7)',
    K: 'var(--gray-10)', P: 'var(--gray-5)', p: 'var(--gray-7)', L: 'var(--gray-2)', G: 'var(--gray-7)',
  },
  황금: {
    H: 'var(--gold-30)', W: 'var(--gold-80)', F: 'var(--gold-60)', B: 'var(--gold-45)', D: 'var(--gold-20)',
    K: 'var(--gray-10)', P: 'var(--gold-45)', p: 'var(--gold-30)', L: 'var(--gold-100)', G: 'var(--gold-30)',
  },
}

export function StatueArt({ size = 96, tier }: Size & { tier: Tier }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const gold = tier === '황금'
  return (
    <ArtSvg w={16} h={20} size={size} className="art-statue" label={`${tier} 산타 동상`}>
      <Pix grid={STATUE_GRID} pal={STATUE_PAL[tier]} />
      {tier === '눈사람' && <Dots color="var(--white)" cells={[[2, 14], [13, 12], [1, 15]]} />}
      {gold && (
        <>
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={16} height={20}>
            <Pix grid={STATUE_GRID} pal={{ ...Object.fromEntries('HWFBDKPpLG'.split('').map((c) => [c, 'var(--white)'])) }} />
          </mask>
          <g mask={`url(#m${id})`}>
            <g className="a-shine">
              <polygon points="5,0 8,0 5,20 2,20" style={{ fill: 'var(--white)', opacity: 0.75 }} />
            </g>
          </g>
          <Spark x={1} y={4} delay={0} />
          <Spark x={14} y={7} delay={0.7} />
          <Spark x={13} y={1} delay={1.1} />
        </>
      )}
    </ArtSvg>
  )
}

/* -------------------------------- 오너먼트 -------------------------------- */

const ORN_GRID = [
  '.....YY.....',
  '.....YY.....',
  '....yyyy....',
  '...BBBBBB...',
  '..BLLBBBBD..',
  '.BLLBBBBBBD.',
  '.BLBBBBBBBD.',
  '.BBBBBBBBBD.',
  '.BBBBBBBBDD.',
  '.BBBBBBBDDD.',
  '..BBBBBDDD..',
  '...DDDDDD...',
]

const ORN_PAL = {
  red: { B: 'var(--red-20)', D: 'var(--red-10)', L: 'var(--red-50)', Y: 'var(--gray-4)', y: 'var(--gold-45)' },
  green: { B: 'var(--green-20)', D: 'var(--green-10)', L: 'var(--green-50)', Y: 'var(--gray-4)', y: 'var(--gold-45)' },
  gold: { B: 'var(--gold-45)', D: 'var(--gold-30)', L: 'var(--gold-100)', Y: 'var(--gray-4)', y: 'var(--red-20)' },
}

export function Ornament({ size = 32, color = 'red' }: Size & { color?: 'red' | 'green' | 'gold' }) {
  return (
    <ArtSvg w={12} h={12} size={size} className="art-orn" label="트리 장식">
      <Pix grid={ORN_GRID} pal={ORN_PAL[color]} />
    </ArtSvg>
  )
}

/* --------------------------------- 봉투 --------------------------------- */

const ENV_BODY = [
  'rrrrrrrrrrrrrrrrrrrr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rRRRRRRRRRRRRRRRRRRr',
  'rrrrrrrrrrrrrrrrrrrr',
]
const ENV_FLAP = [
  '.pppppppppppppppppp.',
  '..PPPPPPPPPPPPPPPP..',
  '...PPPPPPPPPPPPPP...',
  '....PPPPPPPPPPPP....',
  '......PPPPPPPP......',
  '........PPPP........',
]
const ENV_PAL: Pal = { r: 'var(--red-10)', R: 'var(--red-20)', p: 'var(--red-5)', P: 'var(--red-30)', Y: 'var(--gold-45)', y: 'var(--gold-30)' }
const ENV_PAPER = [
  'oooooooooooooo',
  'wwwwwwwwwwwwww',
  'wggggggggggggw',
  'wwwwwwwwwwwwww',
  'wggggggggwwwww',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
]
const PAPER_PAL: Pal = { o: 'var(--gold-30)', w: 'var(--gold-105)', g: 'var(--gold-80)' }

export function Envelope({ size = 120, open = false }: Size & { open?: boolean }) {
  return (
    <ArtSvg w={20} h={18} size={size} className="art-env" label="봉투">
      <g transform="translate(0 6)">
        {/* 열린 뚜껑 (뒤) */}
        <g className="a-flap" style={{ opacity: open ? 1 : 0, transform: open ? 'scaleY(-1)' : 'scaleY(-0.3)', transformOrigin: '0 0' }}>
          <Pix grid={ENV_FLAP} pal={ENV_PAL} />
        </g>
        <g className="a-paper" style={{ transform: open ? 'translateY(-3px)' : 'translateY(4px)', opacity: open ? 1 : 0 }}>
          <Pix grid={ENV_PAPER} pal={PAPER_PAL} ox={3} oy={0} />
        </g>
        <Pix grid={ENV_BODY} pal={ENV_PAL} />
        {/* 닫힌 뚜껑 (앞) */}
        <g className="a-flap" style={{ opacity: open ? 0 : 1, transform: open ? 'scaleY(0.2)' : 'scaleY(1)', transformOrigin: '0 0' }}>
          <Pix grid={ENV_FLAP} pal={ENV_PAL} />
          <Pix grid={['YY', 'yy']} pal={ENV_PAL} ox={9} oy={3} />
        </g>
      </g>
    </ArtSvg>
  )
}

/* ---------------------------- 크리스마스 트리 ---------------------------- */

const TIERS = [
  { top: 14, h: 8, hw: 8 },
  { top: 20, h: 7, hw: 10 },
  { top: 9, h: 7, hw: 6 },
  { top: 5, h: 6, hw: 4 },
]

function treeRects() {
  const rects: ReactElement[] = []
  TIERS.forEach((t, ti) => {
    for (let r = 0; r < t.h; r++) {
      const y = t.top + r
      const half = 1 + Math.round((r * (t.hw - 1)) / (t.h - 1))
      const x0 = 12 - half
      const last = r === t.h - 1
      const mainW = last ? 0 : Math.max(2 * half - 2, 0)
      if (last) {
        rects.push(<rect key={`${ti}-${r}`} x={x0} y={y} width={2 * half} height={1} style={{ fill: 'var(--green-10)' }} />)
      } else {
        rects.push(<rect key={`${ti}-${r}a`} x={x0} y={y} width={mainW} height={1} style={{ fill: 'var(--green-20)' }} />)
        rects.push(<rect key={`${ti}-${r}b`} x={x0 + mainW} y={y} width={2 * half - mainW} height={1} style={{ fill: 'var(--green-10)' }} />)
        rects.push(<rect key={`${ti}-${r}c`} x={x0} y={y} width={1} height={1} style={{ fill: 'var(--green-30)' }} />)
      }
    }
  })
  return rects
}

const LIGHTS: [number, number, string][] = [
  [13, 6, 'var(--gold-45)'], [11, 8, 'var(--red-40)'],
  [10, 12, 'var(--red-40)'], [14, 13, 'var(--gold-45)'], [12, 15, 'var(--white)'],
  [9, 19, 'var(--gold-45)'], [15, 18, 'var(--red-40)'], [12, 21, 'var(--white)'],
  [10, 22, 'var(--red-40)'], [17, 23, 'var(--gold-45)'], [6, 24, 'var(--gold-45)'],
  [12, 25, 'var(--red-40)'], [15, 26, 'var(--white)'], [4, 26, 'var(--red-40)'],
]

const STAR = [
  '..Y..',
  '.YYY.',
  'YYYYY',
  '.YYY.',
  '.Y.Y.',
]

export function PixelTree({ size = 280 }: Size) {
  return (
    <ArtSvg w={24} h={30} size={size} className="art-tree" label="크리스마스 트리">
      <g>{treeRects()}</g>
      <Pix grid={['tttt', 'tttt']} pal={{ t: 'var(--gold-10)' }} ox={10} oy={27} />
      <rect x={10} y={29} width={4} height={1} style={{ fill: 'var(--gold-20)' }} />
      {/* 선물 */}
      <Pix grid={['RRRR', 'YYYY', 'RRRR']} pal={{ R: 'var(--red-20)', Y: 'var(--gold-45)' }} ox={3} oy={27} />
      <Pix grid={['GGGG', 'RRRR', 'GGGG']} pal={{ R: 'var(--red-20)', G: 'var(--gold-45)' }} ox={17} oy={27} />
      {/* 전구 */}
      {LIGHTS.map(([x, y, c], i) => (
        <rect
          key={i}
          className="a-light"
          x={x}
          y={y}
          width={1}
          height={1}
          style={{ fill: c, animationDelay: `${(i % 5) * 0.28}s` }}
        />
      ))}
      {/* 별 */}
      <g className="a-star">
        <Pix grid={STAR} pal={{ Y: 'var(--gold-45)' }} ox={10} oy={0} />
        <rect x={12} y={2} width={1} height={1} style={{ fill: 'var(--gold-100)' }} />
      </g>
      <Spark x={7} y={2} delay={0.2} />
      <Spark x={17} y={3} delay={0.9} />
      <Spark x={4} y={12} delay={1.3} />
      <Spark x={20} y={14} delay={0.5} />
    </ArtSvg>
  )
}

/* ------------------------------ 기부 품목 아이콘 ------------------------------ */

const ICONS: Record<string, { grid: string[]; pal: Pal }> = {
  lollipop: {
    grid: [
      '....RRRR....',
      '..RRRRRRRR..',
      '.RRWWRRRRRR.',
      '.RWRRWWRRRR.',
      '.RWRWRRWRRR.',
      '.RRWWRRRWRR.',
      '..RRRRRRRR..',
      '....RRRR....',
      '.....SS.....',
      '.....SS.....',
      '.....SS.....',
      '.....SS.....',
    ],
    pal: { R: 'var(--red-20)', W: 'var(--white)', S: 'var(--gray-3)' },
  },
  fish: {
    grid: [
      '............',
      '............',
      '...OOOOO....',
      '..OOOOOOO..O',
      '.OOKOODOOOOO',
      '.OOOOODOOOOO',
      '.OOOOODOOOOO',
      '..OOOOOOO..O',
      '...OOOOO....',
      '............',
      '............',
      '............',
    ],
    pal: { O: 'var(--gold-30)', D: 'var(--gold-10)', K: 'var(--gray-10)' },
  },
  heatpack: {
    grid: [
      '..Y....Y....',
      '...Y..Y.....',
      '..Y....Y....',
      '.RRRRRRRRRR.',
      '.RRRRRRRRRR.',
      '.RWWWWWWWWR.',
      '.RWRRWRRWWR.',
      '.RWWWWWWWWR.',
      '.RRRRRRRRRR.',
      '.rrrrrrrrrr.',
      '............',
      '............',
    ],
    pal: { R: 'var(--red-20)', r: 'var(--red-10)', W: 'var(--white)', Y: 'var(--gold-45)' },
  },
  socks: {
    grid: [
      '..WWWWWW....',
      '..WWWWWW....',
      '..PPPPPP....',
      '..PPPPPP....',
      '..WWWWWW....',
      '..PPPPPP....',
      '..PPPPPPPP..',
      '..PPPPPPPPP.',
      '..PPPPPPPPP.',
      '..pppppppp..',
      '............',
      '............',
    ],
    pal: { W: 'var(--white)', P: 'var(--red-40)', p: 'var(--red-30)' },
  },
  mitten: {
    grid: [
      '....RRRR....',
      '...RRRRRR...',
      '...RRRRRR...',
      '.RRRRRRRRR..',
      '.RRWRRWRRR..',
      '..RRRRRRRR..',
      '...RRRRRR...',
      '...WWWWWW...',
      '...WWWWWW...',
      '...wwwwww...',
      '............',
      '............',
    ],
    pal: { R: 'var(--red-20)', W: 'var(--white)', w: 'var(--gray-2)' },
  },
  scarf: {
    grid: [
      '............',
      '............',
      '.GGGGGGGGGG.',
      'GGGGGGGGGGGG',
      'GRGGRGGRGGRG',
      '.GGGGGGGGGG.',
      '.....GGGGG..',
      '.....GGGGG..',
      '.....RRRRR..',
      '.....GGGGG..',
      '.....G.G.G..',
      '............',
    ],
    pal: { G: 'var(--green-20)', R: 'var(--red-20)' },
  },
  heart: {
    grid: [
      '............',
      '..RRR..RRR..',
      '.RRRRRRRRRR.',
      '.RRWRRRRRRR.',
      '.RRRRRRRRRR.',
      '..RRRRRRRR..',
      '...RRRRRR...',
      '....RRRR....',
      '.....RR.....',
      '............',
      '............',
      '............',
    ],
    pal: { R: 'var(--red-20)', W: 'var(--red-50)' },
  },
}

function iconKey(item: string): string {
  if (item.includes('츄파')) return 'lollipop'
  if (item.includes('붕어')) return 'fish'
  if (item.includes('핫팩')) return 'heatpack'
  if (item.includes('양말')) return 'socks'
  if (item.includes('장갑')) return 'mitten'
  if (item.includes('목도리')) return 'scarf'
  return 'heart'
}

export function DonationIcon({ size = 40, item }: Size & { item: string }) {
  const ic = ICONS[iconKey(item)]
  return (
    <ArtSvg w={12} h={12} size={size} className="art-icon" label={item}>
      <Pix grid={ic.grid} pal={ic.pal} />
    </ArtSvg>
  )
}

/* ------------------------------ 반쪽 선물 4종 ------------------------------ */

const K2 = 'var(--gray-10)'
const BL = 'var(--red-40)'

const MITTEN_GRID = [
  '................',
  '.....rrrrrr.....',
  '....rRRRRRRr....',
  '....RRRRRRRRr...',
  '....RLRRRRRRr...',
  '..rrRRRRRRRRRr..',
  '.rRRRRRRRRRRRr..',
  '.rRRRRKRRKRRRr..',
  '.rRRRBRRRRBRRr..',
  '..rRRRRRRRRRRr..',
  '...rRRRRRRRRr...',
  '....rRRRRRRr....',
  '....WWWWWWWW....',
  '....wWWwWWwW....',
  '....WWWWWWWWSS..',
  '....wwwwwwww.S.S',
]
const MITTEN_PAL: Pal = {
  R: 'var(--red-20)', r: 'var(--red-10)', L: 'var(--red-40)', W: 'var(--white)', w: 'var(--gray-2)',
  K: K2, B: BL, S: 'var(--gold-45)',
}

const FISH_HEAD = [
  '................',
  '................',
  '......OOOOOOOCCC',
  '....OOOOOOOOOCPP',
  '...OOLLOOOOOOCPP',
  '..OOLOOOOOOOOCPP',
  '..OOOOKOOKOOOCPP',
  '..OOOBOOOOBOOCPP',
  '..OOOOOMMOOOOCPP',
  '..OOOOOOOOOOOCPP',
  '...OOOOOOOOOOCPP',
  '....DDDDDDDDDCCC',
  '.....DDDDDDDD...',
  '................',
  '................',
  '................',
]
const FISH_TAIL = [
  '................',
  '................',
  'CCCOOOOOOOO.....',
  'PPCOOLLOOOOO....',
  'PPCOOLOOOOOOO.FF',
  'PPCOOOOKOOKOOFFF',
  'PPCOOOBOOOOBOFFF',
  'PPCOOOOOMMOOOFF.',
  'PPCOOOOOOOOOOF..',
  'PPCOOOOOOOOO....',
  'CCCDDDDDDDD.....',
  '................',
  '................',
  '................',
  '................',
  '................',
]
const FISH_PAL: Pal = {
  O: 'var(--gold-30)', D: 'var(--gold-20)', L: 'var(--gold-60)', F: 'var(--gold-20)',
  C: 'var(--gold-80)', P: 'var(--red-5)', K: K2, B: BL, M: K2,
}

const SOCK_GRID = [
  '................',
  '....WWWWWWWW....',
  '...WwWWwWWwWW...',
  '....WWWWWWWW....',
  '....GGGGGGGGg...',
  '....WWWWWWWWw...',
  '....GGKGGKGGg...',
  '....GBGGGGBGg...',
  '....GGGGGGGGg...',
  '....WWWWWWWWw...',
  '....GGGGGGGGGGg.',
  '....GGGGGGGGGGGg',
  '....GLGGGGGGGGGg',
  '....gggggggggggg',
  '................',
  '................',
]
const SOCK_PAL: Pal = {
  G: 'var(--green-20)', g: 'var(--green-10)', L: 'var(--green-30)', W: 'var(--white)', w: 'var(--gray-2)',
  K: K2, B: BL,
}

const BAR_GRID = [
  '................',
  '....DDDDDDDDC...',
  '...DHHBBBBBBBCC.',
  '...DHBBBBBBBBBC.',
  '...DHBBBBBBBBCC.',
  '...DBBKBBKBBBC..',
  '...DBPBBBBPBBCC.',
  '...DBBBBMMBBBC..',
  '...DBBBBBBBBCC..',
  '...DBBBBBBBBBC..',
  '...DDDDDDDDDCC..',
  '.......TTT......',
  '.......TTT......',
  '.......TTT......',
  '.......ttt......',
  '................',
]
const BAR_PAL: Pal = {
  D: 'var(--red-5)', B: 'var(--gold-10)', H: 'var(--gold-20)', C: 'var(--gold-80)',
  K: K2, M: K2, P: BL, T: 'var(--gold-60)', t: 'var(--gold-30)',
}

const GIFT_LABEL: Record<GiftType, string> = {
  mitten: '벙어리장갑 한 짝',
  bungeoppang: '붕어빵 반 마리',
  sock: '수면양말 한 짝',
  ssangssangbar: '쌍쌍바 반쪽',
}

export function HalfGiftArt({
  type,
  size = 96,
  side = 'left',
}: {
  type: GiftType
  size?: number
  side?: 'left' | 'right'
}) {
  let grid: string[]
  let pal: Pal
  let flip = side === 'right'
  switch (type) {
    case 'mitten':
      grid = MITTEN_GRID
      pal = MITTEN_PAL
      break
    case 'bungeoppang':
      grid = side === 'right' ? FISH_TAIL : FISH_HEAD
      pal = FISH_PAL
      flip = false
      break
    case 'sock':
      grid = SOCK_GRID
      pal = SOCK_PAL
      break
    default:
      grid = BAR_GRID
      pal = BAR_PAL
  }
  const cls = side === 'right' ? 'a-float-b' : 'a-float'
  return (
    <span style={{ display: 'inline-block', lineHeight: 0, transform: flip ? 'scaleX(-1)' : undefined }}>
      <ArtSvg w={16} h={16} size={size} className="art-half" label={GIFT_LABEL[type]}>
        <g className={cls}>
          <Pix grid={grid} pal={pal} />
        </g>
        <Spark x={flip ? 13 : 2} y={2} delay={0} />
        <Spark x={flip ? 2 : 13} y={13} delay={0.7} color="var(--red-40)" />
      </ArtSvg>
    </span>
  )
}
