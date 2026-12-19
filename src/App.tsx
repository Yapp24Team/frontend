import { useEffect, type ReactElement } from 'react'
import { MotionConfig } from 'motion/react'
import { match, navigate, usePath } from './lib/router'
import { legacyPaths, paths } from './lib/routes'
import Intro from './pages/intro/Intro'
import Landing from './pages/act1/Landing'
import Apply from './pages/act1/Apply'
import Result from './pages/act1/Result'
import GiftPage from './pages/act2/GiftPage'
import Share from './pages/act2/Share'
import FriendReceive from './pages/act2/FriendReceive'
import Reply from './pages/act2/Reply'
import Merged from './pages/act2/Merged'
import Donate from './pages/act3/Donate'
import Promotion from './pages/act3/Promotion'
import TreePage from './pages/act3/TreePage'

// 서비스 흐름 순서 (흐름 설명은 lib/routes.ts)
const ROUTES: [pattern: string, render: (p: Record<string, string>) => ReactElement][] = [
  [paths.intro, () => <Intro />],
  [paths.home, () => <Landing />],
  [paths.apply, () => <Apply />],
  [paths.result, () => <Result />],
  [paths.gift, () => <GiftPage />],
  [paths.share(':token'), (p) => <Share token={p.token} />],
  [paths.receive(':token'), (p) => <FriendReceive token={p.token} />],
  [paths.reply(':token'), (p) => <Reply token={p.token} />],
  [paths.merged(':token'), (p) => <Merged token={p.token} step="gift" />],
  [paths.review(':token'), (p) => <Merged token={p.token} step="review" />],
  [paths.donate, () => <Donate />],
  [paths.promotion, () => <Promotion />],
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
  // 예전 주소는 지금 주소로, 없는 주소는 처음으로
  return <Redirect to={legacyPaths[path.replace(/\/$/, '')] ?? paths.home} />
}

export default function App() {
  const path = usePath()
  return (
    <MotionConfig reducedMotion="user">
      <Route path={path} />
    </MotionConfig>
  )
}
