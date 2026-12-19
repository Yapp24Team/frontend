import { useEffect, type ReactElement } from 'react'
import { legacyPath, match, navigate, usePath } from './lib/router'
import { paths } from './lib/routes'
import { getSanta } from './lib/session'
import Intro from './pages/intro/Intro'
import Landing from './pages/act1/Landing'
import Apply from './pages/act1/Apply'
import Mission from './pages/act1/Mission'
import { Hired } from './pages/act1/Result'
import Workshop from './pages/act2/Workshop'
import Draw from './pages/act2/Draw'
import Share from './pages/act2/Share'
import FriendReceive from './pages/act2/FriendReceive'
import Merged from './pages/act2/Merged'
import Promotion from './pages/act3/Promotion'
import Donate from './pages/act3/Donate'
import Ending from './pages/act3/Ending'
import Inbox from './pages/inbox/Inbox'

// 서비스 흐름 순서 (흐름 설명은 lib/routes.ts)
const ROUTES: [pattern: string, render: (p: Record<string, string>) => ReactElement][] = [
  [paths.shareLink(':token'), (p) => <FriendReceive key={p.token} token={p.token} />],
  [paths.open(':token'), (p) => <Draw key={p.token} token={p.token} />],
  [paths.story, () => (getSanta() ? <Redirect to={paths.recruit} /> : <Intro />)],
  [paths.recruit, () => <Landing />],
  [paths.interview, () => <Apply />],
  [paths.result, () => <Redirect to={paths.hired} />],
  [paths.hired, () => <Hired />],
  [paths.mission, () => <Mission />],
  [paths.retry(':token'), (p) => <Draw key={`retry-${p.token}`} retryToken={p.token} />],
  [paths.draw, () => <Workshop />],
  [paths.art(':id'), (p) => <Workshop key={p.id} artId={p.id} />],
  [paths.sent(':token'), (p) => <Share key={p.token} token={p.token} />],
  [paths.merged(':token'), (p) => <Merged key={p.token} token={p.token} />],
  [paths.promotion, () => <Promotion />],
  [paths.donate, () => <Donate />],
  [paths.ending, () => <Ending />],
  [paths.inbox, () => <Inbox />],
]

function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to, true), [to])
  return null
}

export default function App() {
  const path = usePath()
  for (const [pattern, render] of ROUTES) {
    const params = match(pattern, path)
    if (params) return render(params)
  }
  // 예전 주소는 ?gift= 같은 값까지 그대로 넘기고, 없는 주소는 처음으로 보낸다
  const moved = legacyPath(path)
  return <Redirect to={moved ? moved + window.location.search : paths.story} />
}
