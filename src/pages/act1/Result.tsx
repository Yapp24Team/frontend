import { useEffect, type CSSProperties } from 'react'
import { confettiBurst } from '../../components/motion/confetti'
import { Btn, Cta, Scene, Txt } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import type { Santa } from '../../lib/types'
import { useProgress } from '../act3/progress'
import './act1.css'

/** 산타가 아니면 채용 공고로 보낸다 */
export function useHired(path: string): Santa | null {
  const santa = getSanta()
  const ok = !!santa
  useProgress(ok ? path : null)
  useEffect(() => {
    if (!ok) navigate(paths.recruit, true)
  }, [ok])
  return santa
}

/** UI-13 임시 산타 임명 */
export function Hired() {
  const santa = useHired(paths.hired)
  const ok = !!santa
  useEffect(() => {
    if (!ok) return
    const t = window.setTimeout(confettiBurst, 350)
    return () => window.clearTimeout(t)
  }, [ok])
  if (!santa) return null
  return (
    <Scene>
      <Txt size={19} mt={44} tone="accent">
        YOU'RE HIRED!
      </Txt>
      <Txt as="h1" size={30} mt={22}>
        임시 산타 채용
      </Txt>
      <div className="card a1-id is-pop" style={{ '--w': 331, '--mt': 80 } as CSSProperties}>
        <img src="/pixel/card/id-card.webp" alt="임시 산타 사원증" draggable={false} />
        <div>
          <b>{santa.nickname}</b>
          <small>{'TEMP SANTA\n2026.12.24'}</small>
        </div>
      </div>
      <Txt size={16} mt={72} tone="muted">
        축하합니다! 첫 업무를 시작합니다.
      </Txt>
      <Cta>
        <Btn onClick={() => navigate(paths.mission)} enter>
          첫 업무 확인
        </Btn>
      </Cta>
    </Scene>
  )
}
