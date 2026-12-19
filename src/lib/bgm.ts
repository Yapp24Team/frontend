// 배경음악. 브라우저는 사용자 동작 전에 소리 재생을 막으므로 첫 탭/키 입력 때 시작한다
const KEY = 'bgmOff'

let audio: HTMLAudioElement | null = null
const listeners = new Set<(on: boolean) => void>()

function el() {
  if (!audio) {
    audio = new Audio('/audio/bgm.mp3')
    audio.loop = true
    audio.volume = 0.35
  }
  return audio
}

export function isBgmOff() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function isBgmPlaying() {
  return !!audio && !audio.paused
}

function notify() {
  listeners.forEach((f) => f(isBgmPlaying()))
}

export function playBgm() {
  if (isBgmOff()) return
  el()
    .play()
    .then(notify)
    .catch(() => {})
}

export function toggleBgm() {
  const off = !isBgmOff()
  try {
    localStorage.setItem(KEY, off ? '1' : '0')
  } catch {
    // 저장 못 해도 이번 방문에는 적용된다
  }
  if (off) el().pause()
  else void el().play().catch(() => {})
  notify()
}

export function onBgmChange(f: (on: boolean) => void) {
  listeners.add(f)
  return () => listeners.delete(f)
}

/** 앱 시작 시 한 번. 첫 사용자 동작에서 재생을 시작한다 */
export function armBgm() {
  const start = () => {
    playBgm()
    window.removeEventListener('pointerdown', start)
    window.removeEventListener('keydown', start)
  }
  window.addEventListener('pointerdown', start)
  window.addEventListener('keydown', start)
}
