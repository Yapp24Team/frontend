import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { isBgmPlaying, onBgmChange, toggleBgm } from '../../lib/bgm'
import { pendingCount } from '../../lib/mail'
import { navigate, usePath } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'

// 화면 위 모서리의 작은 버튼: 뒤로가기, 메시지함, 배경음악. 피그마에는 없지만 쓰던 기능이라 작게 남긴다
function goBack() {
  // 링크로 바로 들어와 이전 기록이 없으면 홈으로
  if (window.history.length > 1) window.history.back()
  else navigate(paths.story)
}

function MailButton() {
  const id = getSanta()?.id
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!id) return
    let alive = true
    api
      .inbox(id)
      .then((box) => alive && setN(pendingCount(box)))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [id])
  if (!id) return null
  return (
    <button type="button" className="sc-ico" onClick={() => navigate(paths.inbox)} aria-label={`메시지함${n ? `, 새 소식 ${n}개` : ''}`}>
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M1 3h14v10H1zM3 5v1h1v1h2v1h1v1h2V8h1V7h2V6h1V5z" fillRule="evenodd" />
      </svg>
      {n > 0 && <i>{n}</i>}
    </button>
  )
}

export function Corner({ mail, back }: { mail?: boolean; back?: (() => void) | false }) {
  const path = usePath()
  const [music, setMusic] = useState(isBgmPlaying())
  useEffect(() => onBgmChange(setMusic) as () => void, [])
  const home = path === paths.story || path === paths.recruit
  return (
    <nav className="sc-corner" aria-label="화면 도구">
      {back !== false && (back || !home) ? (
        <button type="button" className="sc-ico" onClick={back || goBack} aria-label="뒤로가기">
          <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M6 3h2v2H6zM4 5h2v2H4zM2 7h12v2H2zM4 9h2v2H4zM6 11h2v2H6z" />
          </svg>
        </button>
      ) : null}
      <span className="sc-corner__gap" />
      {mail && <MailButton />}
      <button
        type="button"
        className="sc-ico"
        onClick={toggleBgm}
        aria-label={music ? '배경음악 끄기' : '배경음악 켜기'}
        aria-pressed={music}
      >
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 6h3v4H2zM5 4h2v8H5zM7 2h2v12H7z" />
          <path d={music ? 'M11 5h1v6h-1zM13 3h1v10h-1z' : 'M11 6h1v1h-1zM12 7h1v2h-1zM13 6h1v1h-1zM11 9h1v1h-1zM13 9h1v1h-1z'} />
        </svg>
      </button>
    </nav>
  )
}
