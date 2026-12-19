import type { Exchange, Gift, GiftType, Inbox, QA, Ornament, OrnamentShape, Santa, Statue, TrackedExchange, Tree } from './types'

// 배포에서는 vercel.json rewrite가, 로컬에서는 vite proxy가 /api를 백엔드로 넘긴다
const BASE = import.meta.env.VITE_API_BASE ?? ''

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new ApiError(res.status, data?.message ?? '잠시 후 다시 시도해 주세요.')
  }
  return res.json() as Promise<T>
}

export const api = {
  createSanta: (nickname: string, answers: QA[], linkToken?: string) =>
    req<Santa>('POST', '/santas', { nickname, answers, linkToken }),
  createArt: (santaId: number, prompt: string) =>
    req<{ type: string }>('POST', '/art', { santaId, prompt }),
  artStatus: (id: string) => req<{ status: 'pending' | 'ready' | 'failed' }>('GET', `/art/${id}`),
  getSanta: (id: number) => req<Santa>('GET', `/santas/${id}`),
  // 후원은 외부 후원처 링크로 하고, 발령은 승진 처리만 한다
  promote: (id: number) => req<Santa>('POST', `/santas/${id}/promote`),
  createGift: (santaId: number, type: GiftType, message: string) => req<Gift>('POST', '/gifts', { santaId, type, message }),
  // giftId 대신 type과 message를 주면 반쪽 생성까지 한 번에 처리한다
  createExchange: (b: {
    santaId: number
    giftId?: number
    type?: GiftType
    message?: string
    friendName?: string
    tip?: string
    reason?: string
  }) =>
    req<Exchange>('POST', '/exchanges', b),
  getExchange: (token: string) => req<Exchange>('GET', `/exchanges/${token}`),
  reply: (token: string, b: { santaId: number; giftId: number; counterTip?: string }) =>
    req<Exchange>('POST', `/exchanges/${token}/reply`, b),
  hq: (token: string) => req<Exchange>('POST', `/exchanges/${token}/hq`),
  donate: (b: { santaId: number; item: string; amount: number; statueName?: string; statueMessage?: string; style?: number }) =>
    req<{ santa: Santa; statue: Statue }>('POST', '/donations', b),
  updateStatue: (id: number, b: { santaId: number; name?: string; message?: string; style?: number }) =>
    req<Statue>('PATCH', `/statues/${id}`, b),
  epitaphSuggestions: (santaId: number) =>
    req<{ suggestions: string[] }>('POST', `/santas/${santaId}/epitaph-suggestions`),
  openExchange: (token: string, santaId?: number) => req<{ ok: boolean }>('POST', `/exchanges/${token}/open`, { santaId }),
  // 메시지함: 보낸 제보 현황과 받은 반쪽
  inbox: (santaId: number) => req<Inbox>('GET', `/santas/${santaId}/inbox`),
  sentExchanges: (santaId: number) => req<TrackedExchange[]>('GET', `/santas/${santaId}/exchanges`),
  ornaments: () => req<{ ornaments: Ornament[] }>('GET', '/ornaments'),
  hangOrnament: (b: { santaId: number; shape: OrnamentShape; message: string; x: number; y: number }) =>
    req<Ornament>('POST', '/ornaments', b),
  tree: () => req<Tree>('GET', '/tree'),
}
