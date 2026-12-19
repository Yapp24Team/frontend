import { useEffect } from 'react'
import { legacyPath } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getLastToken, getSanta } from '../../lib/session'

// 다시 접속했을 때 이어서 할 수 있게, 마지막으로 본 진행 화면 주소를 저장한다 (이 브라우저에만)
const KEY = 'progressPath'

export const STEPS = ['입사 지원', '반쪽 선물 보내기', '반쪽 합체', '배달 실적', '정식 산타 발령'] as const

export function saveProgress(path: string) {
  try {
    localStorage.setItem(KEY, path)
  } catch {
    // 저장 실패해도 진행
  }
}

/** 화면에 들어오면 그 주소를 진행 위치로 저장 */
export function useProgress(path: string | null) {
  useEffect(() => {
    if (path) saveProgress(path)
  }, [path])
}

function stepOf(path: string) {
  if (path.startsWith(paths.promotion)) return 4
  if (path.startsWith(paths.review) || path.startsWith(paths.donate)) return 3
  if (path.startsWith(paths.merged(''))) return 2
  if (path.startsWith(paths.send)) return 1
  return 0
}

/** 이어서 갈 주소와 단계. 산타 정보가 없으면 null (처음 온 사람) */
export function resumeTarget(): { path: string; step: number } | null {
  const santa = getSanta()
  if (!santa) return null
  if (santa.promoted) return { path: paths.promotion, step: 4 }
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    saved = null
  }
  // 주소 정리 전에 저장된 기록. 그때의 /share/:token 은 지금의 /send/:token 이다
  if (saved) saved = legacyPath(saved) ?? saved.replace(/^\/share\//, paths.sent(''))
  const last = getLastToken()
  const path = saved ?? (last ? paths.sent(last) : paths.result)
  return { path, step: stepOf(path) }
}

/** 처음부터 다시: 이 브라우저에 저장된 진행 기록을 지운다 (인트로 본 기록은 유지) */
export function clearProgress() {
  for (const k of ['santa', 'gift', 'lastToken', 'pendingToken', 'statue', 'nickname', KEY]) {
    try {
      localStorage.removeItem(k)
    } catch {
      // 무시
    }
  }
}
