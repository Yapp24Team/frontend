let host: HTMLDivElement | null = null

export function toast(message: string) {
  if (!host?.isConnected) {
    host = document.createElement('div')
    host.className = 'sc-toasts'
    host.setAttribute('role', 'status')
    document.body.appendChild(host)
  }
  const el = document.createElement('div')
  el.textContent = message
  host.replaceChildren(el)
  window.setTimeout(() => el.remove(), 2600)
}
