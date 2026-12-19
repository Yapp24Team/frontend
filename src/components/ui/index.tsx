import { Children, isValidElement, type ReactNode } from 'react'
import { Snow } from '../motion'
import { SantaMascot } from '../art'
import './ui.css'

type Color = 'red' | 'green' | 'gold'

export function Page({ children, bg = 'snow' }: { children: ReactNode; bg?: 'snow' | 'red' | 'green' | 'paper' }) {
  const hasCta = Children.toArray(children).some((c) => isValidElement(c) && c.type === BottomCTA)
  return (
    <div className={`ui-page ui-page--${bg}`}>
      {bg !== 'paper' && <Snow />}
      <main className={`ui-page__inner${hasCta ? ' ui-page__inner--cta' : ''}`}>{children}</main>
    </div>
  )
}

export function Button(props: {
  children: ReactNode
  variant?: 'solid' | 'outline' | 'ghost'
  color?: Color
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  full?: boolean
}) {
  const { variant = 'solid', color = 'red', full } = props
  return (
    <button
      type="button"
      className={`ui-btn ui-btn--${variant} ui-btn--${color}${full ? ' ui-btn--full' : ''}`}
      onClick={props.onClick}
      disabled={props.disabled || props.loading}
      aria-busy={props.loading || undefined}
    >
      {props.loading && <span className="ui-btn__spin" aria-hidden="true" />}
      {props.children}
    </button>
  )
}

export function BottomCTA({ children }: { children: ReactNode }) {
  return (
    <div className="ui-cta">
      <div className="ui-cta__inner">{children}</div>
    </div>
  )
}

export function Card({ children, tone = 'paper' }: { children: ReactNode; tone?: 'paper' | 'white' | 'red' | 'green' }) {
  return <section className={`ui-card ui-card--${tone}`}>{children}</section>
}

export function TextField(props: {
  label?: string
  value: string
  onChange: (v: string) => void
  maxLength?: number
  placeholder?: string
  multiline?: boolean
  onEnter?: () => void
}) {
  const { label, value, onChange, maxLength, placeholder, multiline, onEnter } = props
  return (
    <label className="ui-field">
      {label && <span className="ui-field__label">{label}</span>}
      {multiline ? (
        <textarea
          className="ui-field__control"
          rows={4}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="ui-field__control"
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && onEnter) {
              e.preventDefault()
              onEnter()
            }
          }}
        />
      )}
      {maxLength !== undefined && (
        <span className={`ui-field__count${value.length >= maxLength ? ' ui-field__count--full' : ''}`}>
          {value.length}/{maxLength}
        </span>
      )}
    </label>
  )
}

export function Choice(props: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="ui-choice" role="group">
      {props.options.map((o) => (
        <button key={o} type="button" className="ui-choice__item" aria-pressed={props.value === o} onClick={() => props.onChange(o)}>
          <span>{o}</span>
          <span className="ui-choice__check" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
              <path d="M2 7.5 L5.5 11 L12 3" />
            </svg>
          </span>
        </button>
      ))}
    </div>
  )
}

export function Loading({ message, mascot = true }: { message: string; mascot?: boolean }) {
  return (
    <div className="ui-loading" role="status" aria-live="polite">
      {mascot && (
        <div className="ui-loading__mascot" aria-hidden="true">
          <SantaMascot size={72} mood="idle" />
        </div>
      )}
      <div className="ui-loading__row">
        <div className="ui-loading__flakes" aria-hidden="true">
          <span className="ui-loading__flake" />
          <span className="ui-loading__flake" />
          <span className="ui-loading__flake" />
          <span className="ui-loading__flake" />
        </div>
      </div>
      <p className="ui-loading__msg">
        {message}
        <span className="ui-loading__dots" aria-hidden="true">
          <span className="ui-loading__dot" />
          <span className="ui-loading__dot" />
          <span className="ui-loading__dot" />
        </span>
      </p>
    </div>
  )
}

let toastHost: HTMLDivElement | null = null

export function toast(message: string) {
  if (typeof document === 'undefined') return
  if (!toastHost || !toastHost.isConnected) {
    toastHost = document.createElement('div')
    toastHost.className = 'ui-toast-host'
    toastHost.setAttribute('role', 'status')
    document.body.appendChild(toastHost)
  }
  const el = document.createElement('div')
  el.className = 'ui-toast'
  el.textContent = message
  toastHost.appendChild(el)
  window.setTimeout(() => el.classList.add('ui-toast--out'), 2200)
  window.setTimeout(() => el.remove(), 2500)
}
export { DeptBar, type Dept } from './DeptBar'
