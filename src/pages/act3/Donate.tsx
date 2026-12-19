import { useEffect, useState } from 'react'
import { Btn, Cta, Notice, Pic, Scene, Txt, usePreload } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { useProgress } from './progress'
import './act3.css'

// 외부 후원처. 제휴 관계 아님. 이름만 글자로 쓴다.
const PLACES = [
  { title: '어린이에게 선물', desc: '따뜻한 연말을 선물해요', icon: 'certificate', org: '초록우산 산타원정대', url: 'https://santa.chorogusan.or.kr' },
  { title: '보호 동물에게 선물', desc: '따뜻한 겨울을 함께해요', icon: 'ribbon', org: '동물자유연대', url: 'https://www.animals.or.kr' },
]

/** UI-23 후원 선택 */
export default function Donate() {
  const ok = !!getSanta()
  const [pick, setPick] = useState(0)
  useProgress(ok ? paths.donate : null)
  useEffect(() => {
    if (!ok) navigate(paths.recruit, true)
  }, [ok])
  if (!ok) return null
  const place = PLACES[pick]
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
        <Btn href={place.url} onClick={() => navigate(paths.thanks)}>
          후원처 확인하기
        </Btn>
      </Cta>
    </Scene>
  )
}

/** UI-24 후원 확인 */
export function Thanks() {
  usePreload('bg/village.webp')
  useProgress(getSanta() ? paths.thanks : null)
  return (
    <Scene kind="gift">
      <Notice>THANK YOU</Notice>
      <Pic src="/pixel/prop/gift.webp" w={207} h={200} mt={146} className="is-float" />
      <Txt as="h1" size={26} mt={58} tone="plum">
        {'따뜻한 마음을\n전해주셔서 감사합니다'}
      </Txt>
      <Txt size={13} mt={32} tone="plum">
        {'후원 페이지 이동 완료\n실제 기부 완료 여부는 별도 확인이 필요합니다.'}
      </Txt>
      <Cta>
        <Btn onClick={() => navigate(paths.ending)} enter>
          마지막 인사 보기
        </Btn>
      </Cta>
    </Scene>
  )
}
