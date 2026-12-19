export type Rarity = '흔함' | '희귀' | '전설'
export type GiftType = 'mitten' | 'bungeoppang' | 'sock' | 'ssangssangbar'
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
  report: Report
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
}
export type QA = { question: string; answer: string }
export type Tier = '눈사람' | '나무' | '돌' | '황금'
export type Statue = { id: number; santaId: number; codename: string; epitaph: string; tier: Tier }
export type Tree = {
  santaCount: number
  completedCount: number
  statueCount: number
  completed: { name: string; story: string; codenames: string[] }[]
  statues: Statue[]
}

// 반쪽 선물 4종 (팀이 미리 제작). 백엔드도 같은 이름을 쓴다
export const GIFTS: { type: GiftType; name: string; description: string }[] = [
  { type: 'mitten', name: '벙어리장갑 한 짝', description: '끈이 반으로 잘린 장갑. 나머지 한 짝은 어디에' },
  { type: 'bungeoppang', name: '붕어빵 반 마리', description: '머리일까 꼬리일까. 팥은 공평하게 반' },
  { type: 'sock', name: '수면양말 한 짝', description: '짝 잃은 수면양말. 한쪽 발만 따뜻함' },
  { type: 'ssangssangbar', name: '쌍쌍바 반쪽', description: '원래 둘이 나눠 먹는 아이스크림의 한쪽' },
]
