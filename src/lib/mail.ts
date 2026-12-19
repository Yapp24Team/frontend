import type { Inbox } from './types'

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
