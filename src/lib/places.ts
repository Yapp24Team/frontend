// 외부 후원처. 제휴 관계 아님. 이름만 글자로 쓴다.
export const PLACES = [
  { title: '어린이에게 선물', desc: '따뜻한 연말을 선물해요', icon: 'certificate', org: '초록우산 산타원정대', url: 'https://santa.chorogusan.or.kr' },
  { title: '보호 동물에게 선물', desc: '따뜻한 겨울을 함께해요', icon: 'ribbon', org: '동물자유연대', url: 'https://www.animals.or.kr' },
]

const KEY = 'visitedPlace'

/** 후원처 페이지를 열었다고 남긴다. 실제로 후원했는지는 알 수 없다 */
export function markVisited(url: string) {
  try {
    localStorage.setItem(KEY, url)
  } catch {
    // 저장 못 하면 엔딩에 감사 카드만 안 나온다
  }
}

export function visitedPlace() {
  try {
    return PLACES.find((p) => p.url === localStorage.getItem(KEY))
  } catch {
    return undefined
  }
}
