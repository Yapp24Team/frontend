import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Ani, type AniName } from './Ani'
import { Corner } from './Corner'
import './scene.css'

export { Ani, GiftPic } from './Ani'
export { toast } from './toast'

const v = (o: Record<string, number | string | undefined>) => o as CSSProperties

/**
 * 피그마 390x844 화면 한 장. 자식의 크기와 간격은 피그마 px 숫자 그대로 적고,
 * CSS 변수 --v 가 화면 높이에 맞춰 줄여서 스크롤 없이 들어가게 한다.
 * kind: doc = 크림 바탕 서류 화면(UI-05~14), gift = 선물 화면(UI-15~25)
 */
export function Scene(props: {
  children: ReactNode
  kind?: 'doc' | 'gift'
  bg?: string
  className?: string
  mail?: boolean
  back?: (() => void) | false
}) {
  const { children, kind = 'doc', bg, className = '', mail, back } = props
  return (
    <div className={`sc sc--${kind}`}>
      <main className={`sc-frame ${className}`}>
        {bg && <img className="sc-bg" src={`/pixel/bg/${bg}.webp`} alt="" draggable={false} />}
        {children}
        <Corner mail={mail} back={back} />
      </main>
    </div>
  )
}

/** 글 한 덩어리. size, mt 는 피그마 px */
export function Txt(props: {
  children: ReactNode
  size: number
  mt?: number
  tone?: 'ink' | 'plum' | 'muted' | 'accent'
  as?: 'p' | 'h1' | 'h2'
  className?: string
}) {
  const { as: Tag = 'p', size, mt = 0, tone = 'ink', className = '' } = props
  return (
    <Tag className={`sc-txt sc-txt--${tone} ${className}`} style={v({ '--fs': size, '--mt': mt })}>
      {props.children}
    </Tag>
  )
}

/** 그림 한 장. w, h, mt 는 피그마 px. 비율이 다르면 칸 안에 맞춘다 */
export function Pic(props: { src: string; alt?: string; w: number; h: number; mt?: number; className?: string }) {
  return (
    <img
      className={`sc-pic ${props.className ?? ''}`}
      src={props.src}
      alt={props.alt ?? ''}
      draggable={false}
      style={v({ '--w': props.w, '--h': props.h, '--mt': props.mt ?? 0 })}
    />
  )
}

/** GIF. 동작 줄이기를 켠 기기에서는 정지 그림을 보여준다 */
export function Gif(props: { name: string; alt: string; size: number; mt?: number; className?: string }) {
  return (
    <picture className={`sc-pic ${props.className ?? ''}`} style={v({ '--w': props.size, '--h': props.size, '--mt': props.mt ?? 0 })}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/pixel/gif/${props.name}-still.png`} />
      <img src={`/pixel/gif/${props.name}.gif`} alt={props.alt} draggable={false} />
    </picture>
  )
}

/** 상단 안내 바 */
export function Notice({ children }: { children: ReactNode }) {
  return <p className="sc-notice">{children}</p>
}

export function Btn(props: {
  children: ReactNode
  onClick?: () => void
  kind?: 'solid' | 'line' | 'text'
  busy?: boolean
  disabled?: boolean
  href?: string
  enter?: boolean // 엔터 키로도 누를 수 있다
}) {
  const { kind = 'solid', onClick, busy, disabled, enter, href } = props
  const fire = useRef(onClick)
  useEffect(() => {
    fire.current = busy || disabled ? undefined : onClick
  })
  useEffect(() => {
    if (!enter) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.repeat) return
      if (/^(BUTTON|A|TEXTAREA)$/.test((e.target as HTMLElement | null)?.tagName ?? '')) return
      e.preventDefault()
      fire.current?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enter])
  const cls = `sc-btn sc-btn--${kind}`
  if (href)
    return (
      <a className={cls} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {props.children}
      </a>
    )
  return (
    <button type="button" className={cls} onClick={onClick} disabled={busy || disabled} aria-busy={busy || undefined}>
      {props.children}
    </button>
  )
}

/** 화면 아래에 붙는 버튼 묶음 */
export function Cta({ children, bottom }: { children: ReactNode; bottom?: number }) {
  return (
    <div className="sc-cta" style={bottom === undefined ? undefined : v({ '--cta-b': bottom })}>
      {children}
    </div>
  )
}

/** 안내 한 장: 불러오는 중(선물 상자), 오류와 빈 상태(놀란 산타) */
export function Message(props: { title: string; sub?: string; action?: string; onAction?: () => void; wait?: boolean; once?: AniName }) {
  return (
    <Scene kind="gift" bg="snowpath">
      <Ani name={props.once ?? (props.wait ? 'gift-idle' : 'santa-shock')} once={!!props.once} w={208} h={201} mt={269} />
      <Txt as="h1" size={24} mt={50} tone="plum">
        {props.title}
      </Txt>
      {props.sub && (
        <Txt size={14} mt={14} tone="plum">
          {props.sub}
        </Txt>
      )}
      {props.action && (
        <Cta>
          <Btn onClick={props.onAction} enter>
            {props.action}
          </Btn>
        </Cta>
      )}
    </Scene>
  )
}

/** 다음 화면 그림을 미리 받아 둔다 */
export function usePreload(...src: string[]) {
  const list = src.join('|')
  useEffect(() => {
    for (const s of list.split('|')) new Image().src = `/pixel/${s}`
  }, [list])
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.')
