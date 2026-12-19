import type { TrackedExchange, TrackStatus } from '../../../lib/types'
import './send.css'

const ORDER: TrackStatus[] = ['SENT', 'OPENED', 'APPLIED', 'REPLIED']

function hhmm(iso: string | null | undefined) {
  if (!iso) return ''
  const m = /T(\d{2}:\d{2})/.exec(iso)
  return m ? m[1] : ''
}

/** 택배 배송 조회 패러디 타임라인 */
export function Tracker({ item, friend }: { item: TrackedExchange | null; friend: string }) {
  const rank = item ? ORDER.indexOf(item.status) : 0
  const steps = [
    {
      name: '발송됨',
      time: hhmm(item?.sentAt),
      desc: '통지서가 북극 우체국을 출발했습니다',
    },
    {
      name: '열람함',
      time: hhmm(item?.openedAt),
      desc: `${friend} 님이 통지서를 열람했습니다`,
    },
    {
      name: '지원함',
      time: hhmm(item?.appliedAt),
      desc: `${friend} 님이 '${item?.friendCodename ?? '임시 산타'}'로 지원했습니다`,
    },
    {
      name: '답례 완료',
      time: hhmm(item?.repliedAt),
      desc: `${friend} 님의 반쪽이 도착했습니다`,
    },
  ]
  return (
    <div className="sd-track" aria-live="polite">
      <h2 className="sd-track-title">제보 배송 조회</h2>
      {steps.map((s, i) => {
        const done = i <= rank
        return (
          <div key={s.name} className="sd-step" data-done={done} data-now={i === rank}>
            <span className="sd-dot" aria-hidden />
            <span>
              <span className="sd-step-name">{s.name}</span>
              <span className="sd-step-desc">
                {done ? `${s.time ? s.time + ' ' : ''}${s.desc}` : '대기 중'}
              </span>
            </span>
          </div>
        )
      })}
      <p className="sd-track-foot">5초마다 자동으로 조회합니다. 반전은 없습니다. 아마도.</p>
    </div>
  )
}
