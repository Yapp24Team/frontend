import { useState } from 'react'
import { Ani, Btn, Cta, Gif, Scene, Txt, usePreload } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import './intro.css'

// 스토리 UI-01~04. 다섯 번째 칸은 채용 공고(recruit)다
const PAGES = [
  { title: '산타가 쓰러졌다', text: '크리스마스 이브 아침, 북극.\n산타의 체온은 무려 39.9℃.' },
  { title: '급성 염장 증후군', text: '작년 이브, 커플 가정만 1,224곳.\n올해 커플을 보면 바로 재발합니다.' },
  { title: '올해 배달 금지', text: '엘프 의사의 진단은 단호했다.\n배달할 선물은 아직 산더미인데…' },
  { title: '솔로를 찾아라!', text: '산타가 마지막으로 내린 지시였다.' },
]

function Cast({ page }: { page: number }) {
  if (page === 0)
    return (
      <>
        <Ani className="in-logo" name="logo" alt="솔로의 조건" w={330} h={110} />
        <Gif className="in-sick" name="santa-thermo" size={208} alt="얼음주머니를 얹고 체온계를 문 채 앓아누운 산타" />
        <Ani className="in-thermo is-pop" name="thermometer" w={76} h={85} />
      </>
    )
  if (page === 1)
    return (
      <div className="in-card is-pop">
        <img src="/pixel/card/diagnosis.webp" alt="" draggable={false} />
        <b>진단서</b>
        <p>{'산타 클로스\n급성 염장 증후군\n커플 1,224곳 배달'}</p>
      </div>
    )
  if (page === 2)
    return (
      <>
        <Gif className="in-patient" name="santa-thermo" size={176} alt="침대에 누운 산타" />
        <Ani className="in-elf" name="elf-doctor" alt="차트를 든 엘프 의사" w={118} h={137} />
        <p className="in-say in-say--elf">
          <b>엘프 의사</b>
          {'올해 배달은 금지입니다.\n커플을 보시면… 재발합니다.'}
        </p>
        <p className="in-say in-say--santa">
          <b>산타</b>
          그럼 선물은… 누가…?
        </p>
      </>
    )
  return (
    <>
      <Gif className="in-wake" name="santa-wakeup" size={284} alt="얼음주머니를 날리며 벌떡 일어난 산타" />
      <p className="in-say in-say--shout">
        <b>산타</b>
        커플을 봐도 멀쩡한 자를 찾아라!
      </p>
    </>
  )
}

export default function Intro() {
  const [page, setPage] = useState(0)
  usePreload('bg/bedroom.webp', 'bg/interview.webp', 'gif/santa-wakeup.gif', 'card/diagnosis.webp', 'gif/elf-doctor.gif', 'char/santa-clipboard.webp')

  const next = () => {
    if (page < PAGES.length - 1) return setPage(page + 1)
    try {
      localStorage.setItem('introSeen', '1')
    } catch {
      // 저장 실패는 무시
    }
    navigate(paths.recruit)
  }

  return (
    <Scene className="in" back={page > 0 ? () => setPage(page - 1) : false}>
      <div className={`in-stage in-stage--${page + 1}`}>
        <img className="in-bed" src="/pixel/bg/bedroom.webp" alt="" draggable={false} />
        <div className="in-cast" key={page}>
          <Cast page={page} />
        </div>
      </div>
      <section className="in-read">
        <div className="in-bars" role="img" aria-label={`이야기 ${page + 1} / 5`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={i <= page ? 'on' : ''} />
          ))}
        </div>
        <Txt as="h1" size={29} mt={31}>
          {PAGES[page].title}
        </Txt>
        <Txt size={16} mt={44} tone="muted">
          {PAGES[page].text}
        </Txt>
        <Cta bottom={30}>
          <Btn onClick={next} enter>
            다음
          </Btn>
        </Cta>
      </section>
    </Scene>
  )
}
