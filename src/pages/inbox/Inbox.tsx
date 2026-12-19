import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta } from '../../lib/session'
import { giftImage, type Inbox as InboxData, type TrackStatus } from '../../lib/types'
import { Ani, Btn, Cta, Message, Notice, Scene, errMsg } from '../../components/scene'
import { localSent } from '../../lib/links'
import { markSeen, readSeen } from '../../lib/mail'
import { resumeTarget } from '../act3/progress'
import './inbox.css'

const STATUS: Record<TrackStatus, string> = {
  SENT: '답 기다리는 중',
  OPENED: '열람함',
  APPLIED: '지원함',
  REPLIED: '답례 도착',
}
const ORDER: TrackStatus[] = ['SENT', 'OPENED', 'APPLIED', 'REPLIED']

const hhmm = (iso: string | null) => (iso ? iso.slice(11, 16) : '')

function MatchTag({ m, completed }: { m: boolean | null; completed: boolean }) {
  if (m === true) return <span className="ib-tag is-ok">짝 완성</span>
  if (m === false) return <span className="ib-tag is-no">짝 불일치</span>
  return <span className="ib-tag">{completed ? '결과 보기' : '진행 중'}</span>
}

// 흩어져 있던 제보 현황, 받은 반쪽, 내 통지서를 한곳에 모은 화면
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
        .then(async (b) => {
          const mine = await localSent(b.sent.map((x) => x.token))
          if (alive) setBox({ ...b, sent: [...mine, ...b.sent] })
        })
        .catch((e) => alive && setError(errMsg(e)))
    load()
    const id = window.setInterval(load, 5000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [santa?.id])

  if (!santa) return null

  if (!box)
    return error ? (
      <Message title="메시지함을 열지 못했어요" sub={error} action="돌아가기" onAction={() => navigate(paths.recruit)} />
    ) : (
      <Message wait title="메시지함을 여는 중" />
    )

  const all = [...box.received, ...box.sent]
  const done = all.filter((x) => x.matched === true).length
  const going = all.filter((x) => x.matched === null).length
  const seen = new Set(readSeen())
  const openSent = (token: string, status: TrackStatus) => {
    if (status === 'REPLIED') {
      markSeen([token])
      navigate(paths.merged(token))
    } else navigate(paths.sent(token))
  }

  return (
    <Scene kind="gift" bg="snowpath" className="ib-page">
      <Notice>{santa.nickname}님의 메시지함</Notice>
      <div className="ib">

        <p className="ib-summary">짝 완성 {done} · 진행 중 {going}</p>

        {box.received.length === 0 && box.sent.length === 0 && (
            <section className="ib-sec ib-emptybox">
              <Ani name="stocking-sway" w={84} h={92} />
              <p className="ib-empty">아직 조용해요. 짝을 찾을 첫 반쪽을 보내볼까요?</p>
            </section>
        )}

        {box.received.length > 0 && (
            <section className="ib-sec">
              <h2 className="ib-h">받은 반쪽</h2>
              {box.received.map((r) => {
                const unopened = !r.completed && r.matched === null
                return (
                  <div key={r.token} className="ib-card">
                    <button
                      type="button"
                      className="ib-item"
                      onClick={() => navigate(r.completed ? paths.merged(r.token) : paths.open(r.token))}
                    >
                      <img className="ib-gift" src={giftImage(r.fromGift.type, r.matched === true ? 'pair' : 'half', r.token)} alt={r.fromGift.name} />
                      <span className="ib-main">
                        <strong>{r.fromCodename}</strong>
                        <span className="ib-sub">"{r.fromGift.message}"</span>
                      </span>
                      {unopened ? (
                        <span className="ib-tag is-todo">선물상자 열기</span>
                      ) : (
                        <MatchTag m={r.matched} completed={r.completed} />
                      )}
                    </button>
                    {r.matched === false && (
                      <button type="button" className="ib-retry" onClick={() => navigate(paths.retry(r.token))}>
                        다른 친구와 합쳐보기
                      </button>
                    )}
                  </div>
                )
              })}
            </section>
        )}

        {box.sent.length > 0 && (
            <section className="ib-sec">
              <h2 className="ib-h">보낸 반쪽</h2>
              {box.sent.map((s) => {
                const step = ORDER.indexOf(s.status)
                const isNew = s.status === 'REPLIED' && !seen.has(s.token)
                return (
                  <div key={s.token} className="ib-card">
                    <button type="button" className="ib-item" onClick={() => openSent(s.token, s.status)}>
                      <span className="ib-main">
                        <strong>
                          {s.friendName ?? '친구'}
                          {isNew && <em className="ib-new">NEW</em>}
                        </strong>
                        <span className="ib-steps" aria-label={`진행 ${step + 1}/4`}>
                          {ORDER.map((o, i) => (
                            <i key={o} className={i <= step ? 'on' : ''} />
                          ))}
                        </span>
                        <span className="ib-sub">
                          {STATUS[s.status]} {hhmm(s.repliedAt ?? s.appliedAt ?? s.openedAt ?? s.sentAt)}
                        </span>
                      </span>
                      <MatchTag m={s.matched} completed={s.status === 'REPLIED'} />
                    </button>
                    {s.matched === false && (
                      <button type="button" className="ib-retry" onClick={() => navigate(paths.retry(s.token))}>
                        다른 친구와 합쳐보기
                      </button>
                    )}
                  </div>
                )
              })}
            </section>
        )}

          <section className="ib-docs">
            <span className="ib-docs-h">내 서류</span>
            <button type="button" onClick={() => navigate(paths.hired)}>산타 사원증</button>
            {santa.promoted && (
              <button type="button" onClick={() => navigate(paths.promotion)}>정식 산타 임명장</button>
            )}
          </section>
      </div>
      <Cta>
        <Btn onClick={() => navigate(paths.draw)}>새 선물 만들기</Btn>
        <Btn kind="line" onClick={() => navigate(resumeTarget() ?? paths.recruit)}>
          이어서 하기
        </Btn>
      </Cta>
    </Scene>
  )
}
