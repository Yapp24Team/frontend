// 서비스 흐름 순서대로 적은 전체 경로. 화면 이동은 문자열 대신 이 표를 쓴다.
//
//   [친구가 받은 링크] shareLink ┐
//                               ├→ story → recruit → interview → result → send → sent → review → donate → promotion
//   [직접 들어온 사람] ─────────┘                                    └ 받은 링크가 있으면 open → review
//
//   sent 에서 친구가 답례하면 merged 로 넘어가고, merged 다음도 review 다.
//   이미 산타인 사람이 story 로 오면 recruit 의 내 진행 현황으로 보낸다.
export const paths = {
  // 0. 친구가 받은 링크 (선물상자 도착)
  shareLink: (token: string) => `/share/${token}`,
  open: (token: string) => `/share/${token}/open`, // 합격한 뒤 선물상자를 열어 반쪽을 맞춰 본다
  // 1. 스토리 (메인)
  story: '/',
  // 2. 채용 공고
  recruit: '/recruit',
  // 3. 산타 면접
  interview: '/interview',
  // 4. 합격 통지서
  result: '/result',
  // 5. 반쪽 보내기
  send: '/send',
  // 6. 링크 공유, 답례 기다리기
  sent: (token: string) => `/send/${token}`,
  merged: (token: string) => `/merged/${token}`,
  // 7. 정식 채용 심사 보류
  review: '/review',
  // 8. 후원과 발령
  donate: '/donate',
  promotion: '/promotion',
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
  ['/gift', () => paths.send],
  ['/report', () => paths.send],
]
