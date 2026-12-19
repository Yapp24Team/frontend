import { api } from './api'
import { setGift, setLastToken } from './session'
import { giftName, type Santa, type SantaRef, type TrackedExchange } from './types'

// 내가 만든 공유 링크. 서버의 보낸 목록에는 친구 이름이 있는 링크만 나와서 이 브라우저에도 적어 둔다
const KEY = 'sentTokens'

export function sentTokens(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((t): t is string => typeof t === 'string') : []
  } catch {
    return []
  }
}

function remember(token: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([token, ...sentTokens().filter((t) => t !== token)].slice(0, 20)))
  } catch {
    // 저장 못 해도 지금 화면에서는 공유할 수 있다
  }
}

/** 받침이 있으면 '을', 없으면 '를' */
export function withObject(word: string) {
  const c = word.charCodeAt(word.length - 1) - 0xac00
  return word + (c >= 0 && c < 11172 && c % 28 > 0 ? '을' : '를')
}

export const shareLine = (type: Santa['giftType']) => `내 ${withObject(giftName(type))} 완성해줘!`

/** 내 반쪽을 보낼 링크. 아직 답이 없는 링크가 있으면 그대로 쓰고, 없으면 새로 만든다 */
export async function openLink(santa: Santa, type = santa.giftType): Promise<string> {
  const last = sentTokens()[0]
  if (last) {
    const ex = await api.getExchange(last).catch(() => null)
    if (ex && !ex.completed && ex.fromSanta.id === santa.id && ex.fromGift.type === type) return last
  }
  const ex = await api.createExchange({ santaId: santa.id, type, message: shareLine(type) })
  remember(ex.token)
  setGift(ex.fromGift)
  setLastToken(ex.token)
  return ex.token
}

/** 서버 목록에 없는 내 링크를 메시지함 항목으로 만든다 */
export async function localSent(known: string[]): Promise<TrackedExchange[]> {
  const list = await Promise.all(
    sentTokens()
      .filter((t) => !known.includes(t))
      .map((t) => api.getExchange(t).catch(() => null)),
  )
  return list.flatMap((ex) =>
    ex
      ? [
          {
            token: ex.token,
            friendName: ex.toSanta?.codename ?? null,
            status: ex.completed ? ('REPLIED' as const) : ('SENT' as const),
            sentAt: '',
            openedAt: null,
            appliedAt: null,
            repliedAt: null,
            friendCodename: ex.toSanta?.codename ?? null,
            completedName: ex.completedName,
            matched: ex.matched,
          },
        ]
      : [],
  )
}

const names = new Map<number, string>()

/** 교환 정보에는 코드네임만 있어서 면접 때 적은 이름을 따로 가져온다. 실패하면 코드네임 */
export async function nicknameOf(ref: SantaRef): Promise<string> {
  const hit = names.get(ref.id)
  if (hit) return hit
  if (!ref.id) return ref.codename
  const name = await api.getSanta(ref.id).then((s) => s.nickname, () => '')
  if (name) names.set(ref.id, name)
  return name || ref.codename
}
