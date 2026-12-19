export type Rarity = '흔함' | '희귀' | '전설'
export type GiftType = `art-${string}` | 'mitten' | 'bungeoppang' | 'sock' | 'ssangssangbar' | 'airpod' | 'heart'
export type Gift = { id: number; santaId: number; type: GiftType; name: string; message: string }
export type Metric = { name: string; score: number; comment: string }
export type Report = {
  immunity: number
  metrics: Metric[]
  typeName: string
  typeDescription: string
  opinion: string
  prescription: string
}
export type Santa = {
  id: number
  nickname: string
  codename: string
  evaluation: string
  fitness: number
  promoted: boolean
  report: Report | null
  giftType: GiftType
}
export type SantaRef = { id: number; codename: string }
export type Exchange = {
  token: string
  fromSanta: SantaRef
  fromGift: Gift
  friendName: string | null
  notice: string | null
  toGift: Gift | null
  toSanta: SantaRef | null
  counterNotice: string | null
  completed: boolean
  completedName: string | null
  completedStory: string | null
  matched: boolean | null // 답례 반쪽이 같은 종류면 true, 다르면 false, 아직이면 null
}
export type QA = { question: string; answer: string }
export type Tier = '눈사람' | '나무' | '돌' | '황금'
export type Statue = {
  id: number
  santaId: number
  codename: string
  epitaph: string
  tier: Tier
  name: string
  message: string
  style: number
}
export type TrackStatus = 'SENT' | 'OPENED' | 'APPLIED' | 'REPLIED'
export type TrackedExchange = {
  token: string
  friendName: string | null
  status: TrackStatus
  sentAt: string
  openedAt: string | null
  appliedAt: string | null
  repliedAt: string | null
  friendCodename: string | null
  completedName: string | null
  matched: boolean | null
}
export type OrnamentShape = 'red' | 'green' | 'star' | 'bell' | 'candy' | 'sock'
export type Ornament = { id: number; santaId: number; codename: string; shape: OrnamentShape; message: string; x: number; y: number }

// 동상 산타 모양 8종 (style 0~7)
export const STATUE_STYLES = ['기본 산타', '이불 산타', '넷플릭스 산타', '붕어빵 산타', '루돌프 탈 산타', '퇴근 산타', '헬스 산타', '잠옷 산타']
export type Tree = {
  santaCount: number
  completedCount: number
  statueCount: number
  ornamentCount: number
  completed: { name: string; story: string; codenames: string[] }[]
  statues: Statue[]
}

// 반쪽 선물 4종 (팀이 미리 제작). 백엔드도 같은 이름을 쓴다
export const GIFTS: { type: GiftType; name: string; description: string }[] = [
  { type: 'mitten', name: '장갑 한 짝', description: '끈이 반으로 잘린 장갑. 나머지 한 짝은 어디에' },
  { type: 'bungeoppang', name: '붕어빵 반 마리', description: '머리일까 꼬리일까. 팥은 공평하게 반' },
  { type: 'sock', name: '양말 한 짝', description: '짝 잃은 수면양말. 한쪽 발만 따뜻함' },
  { type: 'ssangssangbar', name: '아이스크림 반쪽', description: '원래 둘이 나눠 먹는 아이스크림의 한쪽' },
  { type: 'airpod', name: '에어팟 한 쪽', description: '한쪽 귀로만 듣는 캐럴. 나머지 한 쪽은 행방불명' },
  { type: 'heart', name: '반쪽 하트', description: '금 간 하트의 한쪽. 나머지 반은 아직 미배송' },
]

export const giftName = (type: GiftType) => type.startsWith('art-') ? '반쪽 선물' : GIFTS.find((g) => g.type === type)?.name ?? ''

// 피그마 픽셀 아트. 반쪽과 한 쌍 그림
export const giftImage = (type: GiftType, kind: 'half' | 'pair' | 'right' = 'half', token?: string) => {
  if (!type.startsWith('art-')) return `/pixel/gift/${type}-${kind === 'right' ? 'half' : kind}.webp`
  const base = import.meta.env.VITE_API_BASE ?? ''
  return kind === 'half' || !token ? `${base}/api/art/${type}/half` : `${base}/api/exchanges/${token}/art/${kind}`
}

export type ReceivedExchange = {
  token: string
  fromCodename: string
  fromGift: Gift
  completed: boolean
  completedName: string | null
  receivedAt: string
  matched: boolean | null
}
export type Inbox = { sent: TrackedExchange[]; received: ReceivedExchange[] }

// 면접 답변으로 뽑히는 반쪽 6종 (백엔드 GiftTypes.DRAW 와 같은 순서)
export const DRAW_TYPES: GiftType[] = ['mitten', 'bungeoppang', 'sock', 'ssangssangbar', 'heart', 'airpod']
