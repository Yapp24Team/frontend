import { useEffect } from 'react'
import { api } from '../../lib/api'
import { legacyPath } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getLastToken, getSanta } from '../../lib/session'

// 다시 접속했을 때 이어서 할 수 있게, 마지막으로 본 진행 화면 주소를 저장한다 (이 브라우저에만)
const KEY = 'progressPath'

/** 화면에 들어오면 그 주소를 진행 위치로 저장 */
export function useProgress(path: string | null) {
  useEffect(() => {
    if (!path) return
    try {
      localStorage.setItem(KEY, path)
    } catch {
      // 저장 실패해도 진행
    }
  }, [path])
}

/** 이어서 갈 주소. 산타 정보가 없으면 null (처음 온 사람) */
export function resumeTarget(): string | null {
  if (!getSanta()) return null
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    saved = null
  }
  // 주소 정리 전에 저장된 기록. 그때의 /share/:token 은 지금의 /send/:token 이다
  if (saved) saved = legacyPath(saved) ?? saved.replace(/^\/share\/([^/]+)$/, (_, t: string) => paths.sent(t))
  const last = getLastToken()
  return saved ?? (last ? paths.sent(last) : paths.result)
}

/** 처음부터 다시: 이 브라우저에 저장된 진행 기록을 지운다 (인트로 본 기록은 유지) */
export function clearProgress() {
  for (const k of ['santa', 'gift', 'lastToken', 'pendingToken', 'statue', 'nickname', 'sentTokens', 'drawn', 'visitedPlace', KEY]) {
    try {
      localStorage.removeItem(k)
    } catch {
      // 무시
    }
  }
}

/** 정식 산타로 임명한다. 임명장이 펼쳐지는 동작(1.4초)은 다 보여준다 */
export const appoint = (id: number) =>
  Promise.all([api.promote(id), new Promise((r) => window.setTimeout(r, 1400))]).then(([s]) => s)
