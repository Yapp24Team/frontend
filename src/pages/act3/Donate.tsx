import { useEffect, useState } from 'react'
import { Btn, Cta, Message, Notice, Pic, Scene, Txt, errMsg, usePreload } from '../../components/scene'
import { api } from '../../lib/api'
import { PLACES, markVisited } from '../../lib/places'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setSanta } from '../../lib/session'
import { useProgress } from './progress'
import './act3.css'

/** UI-23 후원 선택. 후원은 정식 산타의 일이라, 아직 임시 산타면 임명장(promotion)을 먼저 받고 온다 */
export default function Donate() {
  const santa = getSanta()
  const id = santa?.id
  const official = !!santa?.promoted
  const [failed, setFailed] = useState('')
  const [pick, setPick] = useState(0)
  usePreload('bg/village.webp')
  useProgress(official ? paths.donate : null)
  useEffect(() => {
    if (id === undefined) return navigate(paths.recruit, true)
    if (official || failed) return
    let live = true
    api.promote(id).then(
      (s) => {
        if (!live) return
        setSanta({ ...s, promoted: true })
        navigate(paths.promotion, true)
      },
      (e: unknown) => live && setFailed(errMsg(e)),
    )
    return () => {
      live = false
    }
  }, [id, official, failed])
  if (!santa) return null
  if (!official)
    return failed ? (
      <Message title="임명장을 받지 못했어요" sub={failed} action="다시 시도" onAction={() => setFailed('')} />
    ) : (
      <Message title="정식 산타로 임명하는 중" wait />
    )

  const place = PLACES[pick]
  // 후원처는 새 창으로 열리고, 이 창은 마지막 인사로 넘어간다
  const visit = () => {
    markVisited(place.url)
    navigate(paths.ending)
  }

  return (
    <Scene kind="gift">
      <Notice>GIVE A REAL GIFT</Notice>
      <Txt as="h1" size={25} mt={31} tone="plum">
        진짜 선물을 전할 시간
      </Txt>
      <Pic src="/pixel/prop/gift.webp" w={125} h={120} mt={38} />
      <Txt size={14} mt={37} tone="plum">
        마음에 드는 후원 대상을 선택하세요.
      </Txt>
      <div className="a3-places" role="radiogroup" aria-label="후원 대상">
        {PLACES.map((p, i) => (
          <button key={p.url} type="button" role="radio" aria-checked={i === pick} onClick={() => setPick(i)}>
            <img src={`/pixel/prop/${p.icon}.webp`} alt="" draggable={false} />
            <span>
              <b>{p.title}</b>
              {p.desc}
            </span>
          </button>
        ))}
      </div>
      <Txt size={12} mt={34} tone="plum">
        {`${place.org} 페이지가 새 창으로 열립니다.\n솔로의 조건과 제휴 관계가 아닙니다.`}
      </Txt>
      <Cta>
        <Btn href={place.url} onClick={visit}>
          후원처 확인하기
        </Btn>
      </Cta>
    </Scene>
  )
}
