import type { Gift, Santa } from './types'

function get<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : null
  } catch {
    return null
  }
}

function set(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 시크릿 모드 등에서 저장 실패해도 진행
  }
}

export const getSanta = () => get<Santa>('santa')
export const setSanta = (s: Santa | null) => set('santa', s)
export const getGift = () => get<Gift>('gift')
export const setGift = (g: Gift | null) => set('gift', g)
export const getPendingToken = () => get<string>('pendingToken')
export const setPendingToken = (t: string | null) => set('pendingToken', t)
export const getLastToken = () => get<string>('lastToken')
export const setLastToken = (t: string | null) => set('lastToken', t)
