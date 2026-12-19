import { useEffect, useState } from 'react'
import { navigate, usePath } from '../../lib/router'
import { paths } from '../../lib/routes'
import { isBgmPlaying, onBgmChange, toggleBgm } from '../../lib/bgm'
import type { Inbox } from '../../lib/types'
import './deptbar.css'

// 화면 상단 공통 바: 뒤로가기, 로고(홈), 배경음악 켜기/끄기. 메시지함은 홈의 편지 아이콘 하나로만 들어간다
export type Dept = 'hr' | 'hospital' | 'post'

const SEEN_KEY = 'seenReplied'

export function readSeen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

export function markSeen(tokens: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(new Set([...readSeen(), ...tokens]))))
  } catch {
    // 저장 실패해도 배지만 남을 뿐이다
  }
}

/** 답례해야 할 받은 반쪽 + 아직 확인 안 한 답례 도착 */
export function pendingCount(inbox: Inbox): number {
  const seen = new Set(readSeen())
  const toReply = inbox.received.filter((r) => !r.completed).length
  const replied = inbox.sent.filter((s) => s.status === 'REPLIED' && !seen.has(s.token)).length
  return toReply + replied
}

function goBack() {
  // 링크로 바로 들어와 이전 기록이 없으면 홈으로
  if (window.history.length > 1) window.history.back()
  else navigate(paths.story)
}

// dept, step 은 기존 호출부 호환용으로만 받는다
export function DeptBar(_: { dept?: Dept; step?: string }) {
  const path = usePath()
  const [music, setMusic] = useState(isBgmPlaying())

  useEffect(() => onBgmChange(setMusic) as () => void, [])

  return (
    <div className="deptbar-row">
      <div className="deptbar__left">
        {path !== paths.recruit && (
          <button type="button" className="deptbar__back" onClick={goBack} aria-label="뒤로가기">
            <svg viewBox="0 0 16 16" width="20" height="20" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="6" y="3" width="2" height="2" />
              <rect x="4" y="5" width="2" height="2" />
              <rect x="2" y="7" width="12" height="2" />
              <rect x="4" y="9" width="2" height="2" />
              <rect x="6" y="11" width="2" height="2" />
            </svg>
          </button>
        )}
        {path !== paths.recruit && (
          <button type="button" className="deptbar__home" onClick={() => navigate(paths.story)} aria-label="홈으로">
            <img src="/figma/logo.png" alt="솔로의 조건" draggable={false} />
          </button>
        )}
      </div>
      <button
        type="button"
        className="deptbar__sound"
        onClick={toggleBgm}
        aria-label={music ? '배경음악 끄기' : '배경음악 켜기'}
        aria-pressed={music}
      >
        <svg viewBox="0 0 16 16" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="6" width="3" height="4" />
          <rect x="5" y="4" width="2" height="8" />
          <rect x="7" y="2" width="2" height="12" />
          {music ? (
            <>
              <rect x="11" y="5" width="1" height="6" />
              <rect x="13" y="3" width="1" height="10" />
            </>
          ) : (
            <>
              <rect x="11" y="6" width="1" height="1" />
              <rect x="12" y="7" width="1" height="2" />
              <rect x="13" y="6" width="1" height="1" />
              <rect x="11" y="9" width="1" height="1" />
              <rect x="13" y="9" width="1" height="1" />
            </>
          )}
        </svg>
      </button>
    </div>
  )
}
