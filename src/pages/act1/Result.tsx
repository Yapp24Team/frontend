import { useEffect, type CSSProperties } from 'react'
import { confettiBurst } from '../../components/motion/confetti'
import { Btn, Cta, Gif, Pic, Scene, Txt, usePreload } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken, getSanta } from '../../lib/session'
import type { Santa } from '../../lib/types'
import { useProgress } from '../act3/progress'
import './act1.css'

/** 산타가 아니면 채용 공고로 보낸다 */
function useHired(path: string): Santa | null {
  const santa = getSanta()
  const ok = !!santa
  useProgress(ok ? path : null)
  useEffect(() => {
    if (!ok) navigate(paths.recruit, true)
  }, [ok])
  return santa
}

const grade = (n: number) => (n >= 85 ? '면역력 우수' : n >= 70 ? '면역력 양호' : '면역력 보통')

/** UI-12 면접 결과 */
export function Report() {
  const santa = useHired(paths.result)
  usePreload('card/id-card.webp', 'char/santa-gift.webp')
  if (!santa) return null
  const immunity = santa.report?.immunity ?? santa.fitness
  const metrics = santa.report?.metrics.slice(0, 3) ?? []
  return (
    <Scene>
      <Txt size={19} mt={44} tone="accent">
        SANTA REPORT
      </Txt>
      <Txt as="h1" size={26} mt={23}>
        염장 면역 검사 결과
      </Txt>
      <Gif name="santa-stamp" alt="합격 도장을 찍는 산타" size={150} mt={53} />
      <Txt size={72} mt={13} tone="accent" className="is-pop">
        {immunity}%
      </Txt>
      <Txt size={16} mt={-5} tone="muted">
        {grade(immunity)}
        {santa.report?.typeName ? ` · ${santa.report.typeName}` : ''}
      </Txt>
      <ul className="a1-metrics">
        {metrics.map((m) => (
          <li key={m.name} aria-label={`${m.name} ${m.score}점`}>
            {m.name}
            <i style={{ '--p': Math.max(0, Math.min(100, m.score)) } as CSSProperties} />
          </li>
        ))}
      </ul>
      <Cta>
        <Btn onClick={() => navigate(paths.hired)} enter>
          합격 결과 확인
        </Btn>
      </Cta>
    </Scene>
  )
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

/** UI-14 첫 업무 미션. 친구 링크로 온 사람은 뽑은 뒤 바로 그 반쪽과 맞춰 본다 */
export function Mission() {
  const santa = useHired(paths.mission)
  usePreload('bg/giftroom.webp', 'prop/gift.webp', 'bg/cottage.webp')
  if (!santa) return null
  const token = getPendingToken()
  return (
    <Scene>
      <Txt size={19} mt={44} tone="accent">
        YOUR FIRST MISSION
      </Txt>
      <Pic src="/pixel/char/santa-gift.webp" alt="반쪽 선물을 든 산타" w={186} h={186} mt={80} className="is-float" />
      <Txt as="h1" size={28} mt={60}>
        {'선물의 나머지 반쪽을\n완성하시오.'}
      </Txt>
      <Txt size={17} mt={39} tone="muted">
        {'예산 부족으로 선물이 반쪽입니다.\n다른 솔로에게 링크를 보내고\n같은 선물을 뽑으면 완성됩니다.'}
      </Txt>
      <Cta>
        <Btn onClick={() => navigate(token ? paths.open(token) : paths.draw)} enter>
          선물 뽑으러 가기
        </Btn>
      </Cta>
    </Scene>
  )
}
