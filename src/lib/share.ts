import { toast } from '../components/scene/toast'

/** 공유 창을 띄우고, 없는 기기에서는 링크만 복사한다 */
export async function shareOrCopy(text: string, url: string) {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: '솔로의 조건', text, url })
      return
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return // 사용자가 닫음
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    toast('링크를 복사했어요. 친구에게 보내 주세요!')
  } catch {
    window.prompt('아래 링크를 복사해 주세요.', url)
  }
}
