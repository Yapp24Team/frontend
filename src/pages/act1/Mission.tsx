import { useEffect, useState } from 'react'
import { Ani, Btn, Cta, Scene, Txt, usePreload } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getPendingToken } from '../../lib/session'
import '../intro/intro.css'
import Interviewer from './Interviewer'
import { useHired } from './Result'
import './mission.css'

// ms 뒤에 저절로 다음 장면으로 넘어간다. 버튼은 처음부터 있어서 바로 넘어가도 된다
const PAGES = [
  { title: '첫 번째 업무', text: '산타의 작업실로 불려 왔다.', ms: 2000 },
  { title: '선물이 반쪽이다', text: '온전한 선물이 하나도 없다.', ms: 2400 },
  { title: '선물의 나머지 반쪽을\n완성하시오.', text: '다른 솔로에게 링크를 보내고\n같은 선물을 뽑으면 완성됩니다.', ms: 0 },
]
const LAST = PAGES.length - 1

function Say({ children }: { children: string }) {
  return (
    <p className="in-say ms-say">
      <b>산타</b>
      {children}
    </p>
  )
}

function Cast({ page, name }: { page: number; name: string }) {
  if (page === 1)
    return (
      <>
        {/* 상자가 떨어져 들썩이다 사라지면, 산타가 반쪽짜리를 들고 올라온다 */}
        <div className="ms-window">
          <Ani className="ms-half-santa" name="santa-gift" alt="반쪽 선물을 든 산타" w={196} h={196} />
        </div>
        <Ani className="ms-box" name="gift-idle" w={116} h={117} />
        <Say>{'예산이 부족해서…\n선물이 전부 반쪽이네.'}</Say>
      </>
    )
  return (
    <>
      <div className="ms-santa">
        <Interviewer talk={String(page)} />
      </div>
      {page === 0 ? (
        <>
          <Ani className="ms-bell" name="bell" w={64} h={62} />
          <Say>{`${name} 산타,\n자네에게 첫 번째 일을 주겠네.`}</Say>
        </>
      ) : (
        <>
          <div className="ms-match" role="img" aria-label="반쪽 장갑 두 개가 만나 한 켤레가 된다">
            <img src="/pixel/gift/mitten-half.webp" alt="" draggable={false} />
            <img src="/pixel/gift/mitten-half.webp" alt="" draggable={false} />
            <img src="/pixel/gift/mitten-pair.webp" alt="" draggable={false} />
          </div>
          <Say>{'나머지 반쪽을 가진\n솔로를 찾아 주게!'}</Say>
        </>
      )}
    </>
  )
}

/** 첫 업무 UI-14. 산타가 작업실에서 첫 일을 맡기는 짧은 이야기가 저절로 이어진다 */
export default function Mission() {
  const santa = useHired(paths.mission)
  // run 은 다시보기 횟수. 첫 장면에서 눌러도 동작과 시간이 처음부터 다시 돈다
  const [{ page, run }, setAt] = useState({ page: 0, run: 0 })
  usePreload('gif/santa-gift.gif', 'gift/mitten-half.webp', 'gift/mitten-pair.webp', 'bg/giftroom.webp', 'gif/gift-idle.gif', 'bg/cottage.webp')
  useEffect(() => {
    if (page === LAST) return
    const t = window.setTimeout(() => setAt({ page: page + 1, run }), PAGES[page].ms)
    return () => window.clearTimeout(t)
  }, [page, run])
  if (!santa) return null
  const token = getPendingToken()
  return (
    <Scene className="in">
      <div className="in-stage">
        <img className="in-bed" src="/pixel/bg/workshop.webp" alt="" draggable={false} />
        <div className={`in-cast ms-cast--${page + 1}`} key={`${run}-${page}`}>
          <Cast page={page} name={santa.nickname} />
        </div>
        <button type="button" className="sc-ico ms-replay" onClick={() => setAt({ page: 0, run: run + 1 })} aria-label="다시보기" title="다시보기">
          <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M4 2h6v2H4zM2 4h2v7H2zM4 11h2v2H4zM6 13h5v2H6zM11 11h2v2h-2zM13 7h2v4h-2zM10 0h2v6h-2zM12 2h2v2h-2z" />
          </svg>
        </button>
      </div>
      <section className="in-read">
        {page === 0 && (
          <Txt size={15} mt={16} tone="accent">
            YOUR FIRST MISSION
          </Txt>
        )}
        <Txt as="h1" size={page === LAST ? 26 : 29} mt={page === 0 ? 4 : page === LAST ? 20 : 31}>
          {PAGES[page].title}
        </Txt>
        <Txt size={16} mt={page === LAST ? 18 : 36} tone="muted">
          {PAGES[page].text}
        </Txt>
        <Cta bottom={30}>
          <Btn onClick={() => navigate(token ? paths.open(token) : paths.draw)} enter>
            선물 만들러 가기
          </Btn>
        </Cta>
      </section>
    </Scene>
  )
}
