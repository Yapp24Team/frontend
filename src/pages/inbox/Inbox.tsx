import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { giftImage, type Inbox as InboxData, type TrackStatus } from '../../lib/types'
import { BottomCTA, Button, Page } from '../../components/ui'
import { DeptBar, markSeen, readSeen } from '../../components/ui/DeptBar'
import { Head, Pop, Wait, errMsg } from '../act2/shared'
import './inbox.css'

const STATUS: Record<TrackStatus, string> = {
  SENT: '발송됨',
  OPENED: '열람함',
  APPLIED: '지원함',
  REPLIED: '답례 도착',
}
const ORDER: TrackStatus[] = ['SENT', 'OPENED', 'APPLIED', 'REPLIED']

const hhmm = (iso: string | null) => (iso ? iso.slice(11, 16) : '')

// 흩어져 있던 제보 현황, 받은 반쪽, 내 통지서, 광장을 한곳에 모은 화면
export default function Inbox() {
  const santa = getSanta()
  const [box, setBox] = useState<InboxData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!santa) {
      navigate(paths.recruit, true)
      return
    }
    let alive = true
    const load = () =>
      api
        .inbox(santa.id)
        .then((b) => alive && setBox(b))
        .catch((e) => alive && setError(errMsg(e)))
    load()
    const id = window.setInterval(load, 5000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [santa?.id])

  if (!santa) return null

  if (!box) {
    return (
      <Page bg="snow">
        <DeptBar />
        {error ? <p className="ib-error">{error}</p> : <Wait message="메시지함을 여는 중입니다" />}
      </Page>
    )
  }

  const seen = new Set(readSeen())
  const openSent = (token: string, status: TrackStatus) => {
    if (status === 'REPLIED') {
      markSeen([token])
      navigate(paths.merged(token))
    } else navigate(paths.sent(token))
  }

  return (
    <Page bg="snow">
      <DeptBar />
      <div className="ib">
        <Head eyebrow="메시지함" mood="happy" title={`${santa.codename}님의 메시지함`} />

        <Pop i={1}>
          <section className="ib-sec">
            <h2 className="ib-h">받은 반쪽</h2>
            {box.received.length === 0 ? (
              <p className="ib-empty">아직 받은 반쪽이 없습니다. 솔로 친구가 제보해 주길 기다리는 중입니다.</p>
            ) : (
              box.received.map((r) => (
                <button
                  key={r.token}
                  type="button"
                  className="ib-item"
                  onClick={() => navigate(r.completed ? paths.merged(r.token) : paths.reply(r.token))}
                >
                  <img className="ib-gift" src={giftImage(r.fromGift.type)} alt={r.fromGift.name} />
                  <span className="ib-main">
                    <strong>{r.fromCodename}</strong>
                    <span className="ib-sub">"{r.fromGift.message}"</span>
                  </span>
                  <span className={`ib-tag${r.completed ? '' : ' is-todo'}`}>{r.completed ? '합체 완료' : '답례하기'}</span>
                </button>
              ))
            )}
          </section>
        </Pop>

        <Pop i={2}>
          <section className="ib-sec">
            <h2 className="ib-h">보낸 제보</h2>
            {box.sent.length === 0 ? (
              <p className="ib-empty">아직 제보한 친구가 없습니다.</p>
            ) : (
              box.sent.map((s) => {
                const step = ORDER.indexOf(s.status)
                const isNew = s.status === 'REPLIED' && !seen.has(s.token)
                return (
                  <button key={s.token} type="button" className="ib-item" onClick={() => openSent(s.token, s.status)}>
                    <span className="ib-main">
                      <strong>
                        {s.friendName}
                        {isNew && <em className="ib-new">NEW</em>}
                      </strong>
                      <span className="ib-steps" aria-label={`진행 ${step + 1}/4`}>
                        {ORDER.map((o, i) => (
                          <i key={o} className={i <= step ? 'on' : ''} />
                        ))}
                      </span>
                      <span className="ib-sub">
                        {STATUS[s.status]} {hhmm(s.repliedAt ?? s.appliedAt ?? s.openedAt ?? s.sentAt)}
                        {s.completedName ? ` · ${s.completedName}` : ''}
                      </span>
                    </span>
                    <span className={`ib-tag${s.status === 'REPLIED' ? ' is-todo' : ''}`}>
                      {s.status === 'REPLIED' ? '결과 보기' : '현황'}
                    </span>
                  </button>
                )
              })
            )}
          </section>
        </Pop>

        <Pop i={3}>
          <section className="ib-sec">
            <h2 className="ib-h">내 서류</h2>
            <button type="button" className="ib-item" onClick={() => navigate(paths.result)}>
              <span className="ib-main">
                <strong>임시 산타 합격 통지서</strong>
                <span className="ib-sub">염장 면역 {santa.report?.immunity ?? '-'}%</span>
              </span>
              <span className="ib-tag">보기</span>
            </button>
            {santa.promoted && (
              <button type="button" className="ib-item" onClick={() => navigate(paths.promotion)}>
                <span className="ib-main">
                  <strong>정식 산타 발령 공문</strong>
                  <span className="ib-sub">사원증 카드</span>
                </span>
                <span className="ib-tag">보기</span>
              </button>
            )}
            <button type="button" className="ib-item" onClick={() => navigate(paths.plaza)}>
              <span className="ib-main">
                <strong>산타 광장</strong>
                <span className="ib-sub">트리에 오너먼트 걸기</span>
              </span>
              <span className="ib-tag">가기</span>
            </button>
          </section>
        </Pop>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={() => navigate(paths.send)}>
          솔로 친구에게 반쪽 보내기
        </Button>
      </BottomCTA>
    </Page>
  )
}
