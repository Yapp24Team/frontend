import type { Exchange, Gift, GiftType, QA, Santa, Statue, Tree } from './types'

const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'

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
  followUp: (answers: QA[]) => req<{ question: string }>('POST', '/interview/follow-up', { answers }),
  createSanta: (nickname: string, answers: QA[], linkToken?: string) =>
    req<Santa>('POST', '/santas', { nickname, answers, linkToken }),
  getSanta: (id: number) => req<Santa>('GET', `/santas/${id}`),
  createGift: (santaId: number, type: GiftType, message: string) => req<Gift>('POST', '/gifts', { santaId, type, message }),
  createExchange: (b: { santaId: number; giftId: number; friendName?: string; tip?: string; reason?: string }) =>
    req<Exchange>('POST', '/exchanges', b),
  getExchange: (token: string) => req<Exchange>('GET', `/exchanges/${token}`),
  reply: (token: string, b: { santaId: number; giftId: number; counterTip?: string }) =>
    req<Exchange>('POST', `/exchanges/${token}/reply`, b),
  hq: (token: string) => req<Exchange>('POST', `/exchanges/${token}/hq`),
  donate: (santaId: number, item: string, amount: number) =>
    req<{ santa: Santa; statue: Statue }>('POST', '/donations', { santaId, item, amount }),
  tree: () => req<Tree>('GET', '/tree'),
}
