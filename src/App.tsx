import { MotionConfig } from 'motion/react'
import { match, usePath } from './lib/router'
import Landing from './pages/act1/Landing'
import Apply from './pages/act1/Apply'
import Result from './pages/act1/Result'
import Intro from './pages/intro/Intro'
import Inbox from './pages/inbox/Inbox'
import GiftPage from './pages/act2/GiftPage'
import Share from './pages/act2/Share'
import FriendReceive from './pages/act2/FriendReceive'
import Reveal from './pages/act2/Reveal'
import Merged from './pages/act2/Merged'
import Donate from './pages/act3/Donate'
import Promotion from './pages/act3/Promotion'

function Route({ path }: { path: string }) {
  let p: Record<string, string> | null
  if (path === '/' || path === '') return <Landing />
  if (match('/apply', path)) return <Apply />
  if (match('/intro', path)) return <Intro />
  if (match('/result', path)) return <Result />
  if (match('/appointment', path)) return <Result />
  if (match('/gift', path)) return <GiftPage />
  if (match('/report', path)) return <GiftPage />
  if ((p = match('/share/:token', path))) return <Share token={p.token} />
  // 친구가 합격 후 선물상자를 여는 화면. 예전 답례 경로도 여기로 모은다
  if ((p = match('/x/:token/open', path))) return <Reveal token={p.token} />
  if ((p = match('/x/:token/reply', path))) return <Reveal token={p.token} />
  if ((p = match('/x/:token', path))) return <FriendReceive token={p.token} />
  if ((p = match('/merged/:token', path))) return <Merged token={p.token} />
  if (match('/donate', path)) return <Donate />
  if (match('/promotion', path)) return <Promotion />
  if (match('/inbox', path)) return <Inbox />
  return <Landing />
}

export default function App() {
  const path = usePath()
  return (
    <MotionConfig reducedMotion="user">
      <Route path={path} />
    </MotionConfig>
  )
}
