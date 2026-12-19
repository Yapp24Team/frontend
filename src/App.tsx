import { useEffect, type ReactElement } from 'react'
import { MotionConfig } from 'motion/react'
import { legacyPath, match, navigate, usePath } from './lib/router'
import { paths } from './lib/routes'
import { getSanta } from './lib/session'
import Intro from './pages/intro/Intro'
import Landing from './pages/act1/Landing'
import Apply from './pages/act1/Apply'
import Result from './pages/act1/Result'
import GiftPage from './pages/act2/GiftPage'
import Share from './pages/act2/Share'
import FriendReceive from './pages/act2/FriendReceive'
import Reply from './pages/act2/Reply'
import Merged from './pages/act2/Merged'
import Review from './pages/act2/Review'
import Donate from './pages/act3/Donate'
import Promotion from './pages/act3/Promotion'
import TreePage from './pages/act3/TreePage'
import Inbox from './pages/inbox/Inbox'

// 서비스 흐름 순서 (흐름 설명은 lib/routes.ts)
const ROUTES: [pattern: string, render: (p: Record<string, string>) => ReactElement][] = [
  [paths.shareLink(':token'), (p) => <FriendReceive token={p.token} />],
  [paths.reply(':token'), (p) => <Reply token={p.token} />],
  [paths.story, () => (getSanta() ? <Redirect to={paths.recruit} /> : <Intro />)],
  [paths.recruit, () => <Landing />],
  [paths.interview, () => <Apply />],
  [paths.result, () => <Result />],
  [paths.send, () => <GiftPage />],
  [paths.sent(':token'), (p) => <Share token={p.token} />],
  [paths.merged(':token'), (p) => <Merged token={p.token} />],
  [paths.review, () => <Review />],
  [paths.donate, () => <Donate />],
  [paths.promotion, () => <Promotion />],
  [paths.inbox, () => <Inbox />],
  [paths.plaza, () => <TreePage />],
]

function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to, true), [to])
  return null
}

function Route({ path }: { path: string }) {
  for (const [pattern, render] of ROUTES) {
    const params = match(pattern, path)
    if (params) return render(params)
  }
  // 예전 주소는 ?gift= 같은 값까지 그대로 넘기고, 없는 주소는 처음으로 보낸다
  const moved = legacyPath(path)
  return <Redirect to={moved ? moved + window.location.search : paths.story} />
}

export default function App() {
  const path = usePath()
  return (
    <MotionConfig reducedMotion="user">
      <Route path={path} />
    </MotionConfig>
  )
}
