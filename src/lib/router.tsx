import { GIFTS, type GiftType } from './types'
import { useSyncExternalStore } from 'react'

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb)
  return () => window.removeEventListener('popstate', cb)
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

export function navigate(path: string, replace = false) {
  if (replace) window.history.replaceState(null, '', path)
  else window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

// "/x/:token/reply" 같은 패턴을 매칭해 파라미터를 돌려준다
export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/')
  const a = path.replace(/\/$/, '').split('/')
  if (p.length !== a.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i])
    else if (p[i] !== a[i]) return null
  }
  return params
}

/** 친구에게 보내는 링크. 선물 종류를 붙여 두면 받는 쪽이 API 를 기다리지 않고 바로 선물깡을 보여준다 */
export function shareUrl(token: string, giftType?: string) {
  const q = giftType ? `?gift=${encodeURIComponent(giftType)}` : ''
  return `${window.location.origin}/x/${token}${q}`
}

/** 공유 링크의 ?gift= 값을 선물 종류로 읽는다. 모르는 값이면 null */
export function giftTypeFromUrl(): GiftType | null {
  const v = new URLSearchParams(window.location.search).get('gift')
  return GIFTS.some((g) => g.type === v) ? (v as GiftType) : null
}
