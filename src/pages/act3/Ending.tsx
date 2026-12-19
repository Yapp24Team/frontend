import { Btn, Cta, Pic, Scene, Txt } from '../../components/scene'
import { visitedPlace } from '../../lib/places'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { shareOrCopy } from '../../lib/share'
import { useProgress } from './progress'
import './act3.css'

/** UI-25 크리스마스 엔딩. 후원처를 열어 본 사람에게는 감사 인사(UI-24)를 함께 보여준다 */
export default function Ending() {
  const ok = !!getSanta()
  useProgress(ok ? paths.ending : null)
  const place = visitedPlace()
  return (
    <Scene kind="gift" bg="village" mail={ok}>
      <Pic src="/pixel/logo.webp" alt="솔로의 조건" w={334} h={111} mt={70} />
      <div className="a3-bye">
        {place && (
          <section className="a3-thanks is-pop">
            <img src={`/pixel/prop/${place.icon}.webp`} alt="" draggable={false} />
            <div>
              <b>따뜻한 마음, 감사합니다</b>
              <p>{place.org} 페이지를 열었어요.</p>
              <p>후원은 그 페이지에서 마무리해 주세요.</p>
            </div>
          </section>
        )}
        <Txt as="h1" size={23} tone="plum">
          {'혼자여도,\n누군가의 산타가 될 수 있다.'}
        </Txt>
        <Txt size={20} mt={4} tone="accent">
          MERRY CHRISTMAS!
        </Txt>
      </div>
      <Cta bottom={26}>
        <Btn onClick={() => void shareOrCopy('혼자여도, 누군가의 산타가 될 수 있다.', window.location.origin)} enter>
          친구에게 공유하기
        </Btn>
        <Btn kind="text" onClick={() => navigate(paths.recruit)}>
          처음으로
        </Btn>
      </Cta>
    </Scene>
  )
}
