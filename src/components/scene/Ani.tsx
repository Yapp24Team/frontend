import { useEffect, useState, type CSSProperties } from 'react'
import { giftImage, giftName, type GiftType } from '../../lib/types'

// GIF 는 움직일 자리만큼 둘레가 비어 있다. [전체 w, h, 멈춰 있을 때 그림의 x, y, w, h]
const BOX = {
  bell: [440, 440, 60, 74, 319, 311],
  certificate: [440, 440, 57, 51, 300, 337],
  'elf-doctor': [440, 440, 48, 39, 343, 397],
  'gift-idle': [440, 440, 100, 118, 241, 244],
  logo: [737, 263, 18, 17, 702, 233],
  'santa-gift': [440, 440, 18, 33, 404, 404],
  'santa-shock': [440, 440, 105, 98, 250, 338],
  stamp: [440, 440, 74, 93, 292, 317],
  'stocking-bounce': [440, 440, 65, 77, 310, 342],
  'stocking-sway': [440, 440, 65, 61, 310, 342],
  thermometer: [440, 440, 43, 21, 355, 397],
} as const
export type AniName = keyof typeof BOX

type Box = { w: number; h: number; mt?: number; className?: string }

/**
 * Pic 자리에 그대로 넣는 GIF. w, h 는 빈 둘레를 뺀 그림의 크기(피그마 px)다.
 * once: 한 번만 재생하는 GIF. 브라우저가 같은 주소의 재생 상태를 기억하므로 띄울 때마다 새 주소를 만들어 처음부터 재생한다
 */
export function Ani(props: Box & { name: AniName; alt?: string; once?: boolean; onStart?: () => void }) {
  const { name, w, h, mt = 0, once, className = '' } = props
  const file = `/pixel/gif/${name}.gif`
  const [fresh, setFresh] = useState('')
  useEffect(() => {
    if (!once) return
    let live = true
    let url = ''
    fetch(file)
      .then((r) => r.blob())
      .then((b) => {
        if (live) setFresh((url = URL.createObjectURL(b)))
      })
      .catch(() => live && setFresh(file))
    return () => {
      live = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [file, once])
  const src = once ? fresh : file
  const [W, H, x, y, cw, ch] = BOX[name]
  const k = Math.min(w / cw, h / ch)
  const pos = { '--x': (w - cw * k) / 2 - x * k, '--y': (h - ch * k) / 2 - y * k, '--gw': W * k, '--gh': H * k }
  return (
    <span className={`sc-pic sc-ani ${className}`} style={{ '--w': w, '--h': h, '--mt': mt, ...pos } as CSSProperties}>
      {src && (
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`/pixel/gif/${name}-still.png`} />
          <img src={src} alt={props.alt ?? ''} draggable={false} onLoad={props.onStart} />
        </picture>
      )}
    </span>
  )
}

/** 반쪽 선물. 양말은 GIF 로, GIF 가 없는 다른 선물은 같은 동작을 CSS 로 움직인다 */
export function GiftPic({ type, move, className = '', ...box }: Box & { type: GiftType; move: 'sway' | 'bounce' }) {
  if (type === 'sock') return <Ani name={`stocking-${move}`} alt={giftName(type)} className={className} {...box} />
  return (
    <span className={`sc-pic ${className}`} style={{ '--w': box.w, '--h': box.h, '--mt': box.mt ?? 0 } as CSSProperties}>
      <img className={`is-${move}`} src={giftImage(type)} alt={giftName(type)} draggable={false} />
    </span>
  )
}
