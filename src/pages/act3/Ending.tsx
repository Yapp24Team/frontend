import { Btn, Cta, Pic, Scene, Txt } from '../../components/scene'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { shareOrCopy } from '../../lib/share'
import { useProgress } from './progress'
import './act3.css'

/** UI-25 크리스마스 엔딩 */
export default function Ending() {
  const ok = !!getSanta()
  useProgress(ok ? paths.ending : null)
  return (
    <Scene kind="gift" bg="village" mail={ok}>
      <Pic src="/pixel/logo.webp" alt="솔로의 조건" w={334} h={111} mt={70} />
      <div className="a3-bye">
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
