import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate, usePath } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import type { Inbox } from '../../lib/types'
import './deptbar.css'

// 화면 상단 공통 바: 왼쪽 로고(홈), 오른쪽 메시지함. 길 찾기는 이 두 개로 통일한다
export type Dept = 'hr' | 'hospital' | 'post' | 'plaza'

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

// dept, step 은 기존 호출부 호환용으로만 받는다
export function DeptBar(_: { dept?: Dept; step?: string }) {
  const santa = getSanta()
  const path = usePath()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!santa) return
    let alive = true
    api
      .inbox(santa.id)
      .then((box) => alive && setCount(pendingCount(box)))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [santa?.id, path])

  return (
    <div className="deptbar-row">
      {/* 홈 화면은 큰 로고가 이미 있으므로 작은 로고는 숨긴다 */}
      {path === paths.recruit ? (
        <span />
      ) : (
        <button type="button" className="deptbar__home" onClick={() => navigate(paths.story)} aria-label="홈으로">
          <img src="/figma/logo.png" alt="솔로의 조건" draggable={false} />
        </button>
      )}
      {santa && path !== paths.inbox && (
        <button type="button" className="deptbar__inbox" onClick={() => navigate(paths.inbox)}>
          메시지함
          {count > 0 && <span className="deptbar__badge" aria-label={`새 소식 ${count}개`}>{count}</span>}
        </button>
      )}
    </div>
  )
}
