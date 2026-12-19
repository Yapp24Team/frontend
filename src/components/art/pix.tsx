import type { CSSProperties, ReactNode } from 'react'
import './art.css'

export type Pal = Record<string, string>

/** 문자열 그리드를 가로 런 단위 rect 로 변환한다. 팔레트에 없는 문자는 비운다. */
export function Pix({ grid, pal, ox = 0, oy = 0 }: { grid: string[]; pal: Pal; ox?: number; oy?: number }) {
  const out: ReactNode[] = []
  grid.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]
      let e = x
      while (e < row.length && row[e] === c) e++
      const fill = pal[c]
      if (fill) {
        out.push(<rect key={`${x}-${y}`} x={x + ox} y={y + oy} width={e - x} height={1} style={{ fill }} />)
      }
      x = e
    }
  })
  return <>{out}</>
}

export function Dots({ cells, color }: { cells: [number, number][]; color: string }) {
  return (
    <>
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} style={{ fill: color }} />
      ))}
    </>
  )
}

/** 반짝이: 십자 모양 한 점. */
export function Spark({ x, y, color = 'var(--gold-45)', delay = 0 }: { x: number; y: number; color?: string; delay?: number }) {
  const style: CSSProperties = { animationDelay: `${delay}s` }
  return (
    <g className="a-spark" style={style}>
      <rect x={x} y={y} width={1} height={1} style={{ fill: 'var(--white)' }} />
      <rect x={x - 1} y={y} width={1} height={1} style={{ fill: color }} />
      <rect x={x + 1} y={y} width={1} height={1} style={{ fill: color }} />
      <rect x={x} y={y - 1} width={1} height={1} style={{ fill: color }} />
      <rect x={x} y={y + 1} width={1} height={1} style={{ fill: color }} />
    </g>
  )
}

export function ArtSvg({
  w,
  h,
  size,
  className = '',
  label,
  children,
}: {
  w: number
  h: number
  size: number
  className?: string
  label?: string
  children: ReactNode
}) {
  return (
    <svg
      className={`art ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={(size * h) / w}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </svg>
  )
}
