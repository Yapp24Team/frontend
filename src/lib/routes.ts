// 서비스 흐름 순서대로 적은 전체 경로. 화면 이동은 문자열 대신 이 표를 쓴다.
//
//   [본인]  intro → home → apply → result → gift → share ─(친구 답례)→ merged → review → donate → promotion → plaza
//                                              └ 북극 우체국에 맡기면 바로 merged
//   [친구]  receive → (산타가 아니면 intro → home → apply → result) → reply → merged → 이후 동일
export const paths = {
  // 0. 프롤로그
  intro: '/intro',
  // 1. 채용
  home: '/',
  apply: '/apply',
  // 2. 합격 통지서
  result: '/result',
  // 3. 반쪽 보내기
  gift: '/gift',
  share: (token: string) => `/share/${token}`,
  receive: (token: string) => `/x/${token}`, // 친구에게 보내는 공유 링크. 이미 퍼진 링크가 있으니 바꾸지 않는다
  reply: (token: string) => `/x/${token}/reply`,
  // 4. 선물 완성
  merged: (token: string) => `/merged/${token}`,
  review: (token: string) => `/merged/${token}/review`, // 정식 채용 심사 보류
  // 5. 정식 채용
  donate: '/donate',
  promotion: '/promotion',
  // 광장
  plaza: '/plaza',
} as const

/** 예전 주소 → 지금 주소 */
export const legacyPaths: Record<string, string> = {
  '/appointment': paths.result,
  '/report': paths.gift,
  '/tree': paths.plaza,
}
