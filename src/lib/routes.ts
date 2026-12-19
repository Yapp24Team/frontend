// 서비스 흐름 순서대로 적은 전체 경로. 화면 이동은 문자열 대신 이 표를 쓴다. (UI-00 은 피그마 화면 번호)
//
//   [친구가 받은 링크] shareLink ┐
//                               ├→ story → recruit → interview → result → hired → mission → draw → sent → merged
//   [직접 들어온 사람] ─────────┘                     (받은 링크가 있으면 draw 대신 open → merged) ┘
//
//   merged 에서 짝이 맞으면 promotion → donate → ending, 다르면 sent 로 다시 간다.
//   어디서든 후원하기를 누르면 정식 산타 임명(promotion)을 먼저 거쳐 donate 로 간다.
//   이미 산타인 사람이 story 로 오면 recruit 의 이어서 하기로 보낸다.
export const paths = {
  // 친구가 받은 링크 (UI-19)
  shareLink: (token: string) => `/share/${token}`,
  open: (token: string) => `/share/${token}/open`, // 합격한 친구가 자기 반쪽을 뽑아 맞춰 본다 (UI-15, 16)
  // 스토리, 채용 공고 (UI-01~05)
  story: '/',
  recruit: '/recruit',
  // 면접과 심사 (UI-06~11)
  interview: '/interview',
  // 결과, 임명, 첫 업무 (UI-12~14)
  result: '/result',
  hired: '/hired',
  mission: '/mission',
  // 반쪽 뽑기 (UI-15~17)
  draw: '/draw',
  art: (id: string) => `/workshop/${id}`,
  retry: (token: string) => `/draw/${token}`,
  // 링크 공유, 답례 기다리기 (UI-18)
  sent: (token: string) => `/send/${token}`,
  // 합체 결과 (UI-20, 21)
  merged: (token: string) => `/merged/${token}`,
  // 정식 산타 임명 (UI-22)
  promotion: '/promotion',
  // 후원처 고르기, 감사 인사와 엔딩 (UI-23~25)
  donate: '/donate',
  ending: '/ending',
  // 언제든 들르는 곳
  inbox: '/inbox',
} as const

/** 예전 주소 → 지금 주소. 이미 퍼진 공유 링크(/x/:token)가 있으니 지우지 않는다 */
export const LEGACY: [pattern: string, to: (token: string) => string][] = [
  ['/x/:token', paths.shareLink],
  ['/x/:token/open', paths.open],
  ['/x/:token/reply', paths.open],
  ['/intro', () => paths.story],
  ['/apply', () => paths.interview],
  ['/appointment', () => paths.result],
  ['/send', () => paths.draw],
  ['/gift', () => paths.draw],
  ['/report', () => paths.draw],
  ['/review', () => paths.donate],
  ['/thanks', () => paths.ending],
]
