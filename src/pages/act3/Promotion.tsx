import { useEffect, type CSSProperties } from 'react'
import { confettiBurst } from '../../components/motion/confetti'
import { Btn, Cta, Notice, Scene, Txt } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { useProgress } from './progress'
import '../act1/act1.css'
import './act3.css'

/** UI-22 정식 산타 임명. 반쪽을 완성해야 볼 수 있다 */
export default function Promotion() {
  const santa = getSanta()
  const ok = !!santa?.promoted
  useProgress(ok ? paths.promotion : null)
  useEffect(() => {
    if (!ok) return navigate(paths.recruit, true)
    const t = window.setTimeout(confettiBurst, 350)
    return () => window.clearTimeout(t)
  }, [ok])
  if (!santa || !ok) return null
  return (
    <Scene kind="gift">
      <Notice>OFFICIAL SANTA</Notice>
      <div className="card a3-cert is-pop" style={{ '--w': 306, '--mt': 60 } as CSSProperties}>
        <img src="/pixel/card/appointment.webp" alt="" draggable={false} />
        <div>
          <span>정식 산타 임명장</span>
          <b>{santa.nickname}</b>
          <small>2026.12.24</small>
        </div>
      </div>
      <Txt as="h1" size={24} mt={41} tone="plum">
        {'이제 진짜 산타의 일을\n시작할 차례입니다.'}
      </Txt>
      <Txt size={14} mt={13} tone="plum">
        누군가에게 따뜻한 선물을 전해보세요.
      </Txt>
      <Cta bottom={44}>
        <Btn onClick={() => navigate(paths.donate)} enter>
          진짜 선물 후원하기
        </Btn>
        <Btn kind="text" onClick={() => navigate(paths.ending)}>
          나중에 하기
        </Btn>
      </Cta>
    </Scene>
  )
}
