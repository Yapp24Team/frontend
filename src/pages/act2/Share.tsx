import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import { navigate, shareUrl } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getGift, getSanta, setLastToken } from '../../lib/session'
import type { Exchange, TrackedExchange } from '../../lib/types'
import { BottomCTA, Button, DeptBar, Page, toast } from '../../components/ui'
import { NoticeUnfold } from '../../components/motion'
import { useProgress } from '../act3/progress'
import { EmptyState, Head, Pop, Wait, stripNoticeTitle } from './shared'
import { Tracker } from './send/Tracker'
import './send/send.css'

export default function Share({ token }: { token: string }) {
  const santa = getSanta()
  useProgress(santa ? paths.sent(token) : null)
  const [ex, setEx] = useState<Exchange | null>(null)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [track, setTrack] = useState<TrackedExchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const alive = useRef(true)
  const goneRef = useRef(false)

  useEffect(() => {
    alive.current = true
    goneRef.current = false
    const finish = (name: string) => {
      if (goneRef.current) return
      goneRef.current = true
      setLastToken(token)
      toast(`${name} 님의 반쪽이 도착했습니다`)
      navigate(paths.merged(token), true)
    }
    const load = async () => {
      try {
        const e = await api.getExchange(token)
        if (!alive.current) return
        setEx(e)
        setFailed(false)
        if (e.completed) return finish(e.friendName ?? '친구')
        if (santa) {
          const list = await api.sentExchanges(santa.id).catch(() => null)
          if (!alive.current || !list) return
          const mine = list.find((t) => t.token === token) ?? null
          setTrack(mine)
          if (mine?.status === 'REPLIED') finish(mine.friendName ?? e.friendName ?? '친구')
        }
      } catch {
        if (alive.current) setFailed(true)
      }
    }
    load()
    const id = window.setInterval(load, 5000)
    return () => {
      alive.current = false
      window.clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, tries])

  const friend = ex?.friendName ?? '친구'
  const link = shareUrl(token, ex?.fromGift.type ?? getGift()?.type)
  const message = `[산타 인사팀] ${friend}님, 솔로로 제보되셨습니다 ${link}`
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      toast('링크를 복사했습니다. 친구에게 보내 주십시오.')
    } catch {
      toast('복사에 실패했습니다. 직접 선택해 복사해 주십시오.')
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: '솔로의 조건', text: `[산타 인사팀] ${friend}님, 솔로로 제보되셨습니다`, url: link })
    } catch {
      // 사용자가 공유 창을 닫은 경우
    }
  }

  if (!ex && failed) {
    return (
      <Page bg="snow">
        <DeptBar dept="hr" step="3/5" />
        <EmptyState
          title="통지서가 배송 중 분실되었습니다"
          sub="산타 인사팀이 썰매 뒤편을 수색했으나 발견하지 못했습니다. 다시 한 번 찾아보겠습니다."
          action="다시 찾아보기"
          onAction={() => setTries((n) => n + 1)}
        />
      </Page>
    )
  }

  if (!ex) {
    return (
      <Page bg="snow">
        <DeptBar dept="hr" step="3/5" />
        <Wait message="통지서를 불러오는 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
      <DeptBar dept="hr" step="3/5" />
      <div className="a2-body">
        <Head
          eyebrow="STEP 3. 제보 완료"
          mood="happy"
          title="통지서가 준비되었습니다"
        />

        <div className="a2-notice-gap">
          <NoticeUnfold title="솔로 제보 통지서">
            <p className={`a2-notice${noticeOpen ? '' : ' a2-notice--clamp'}`}>
              {ex.notice ? stripNoticeTitle(ex.notice) : '통지서를 작성하지 못했습니다.'}
            </p>
            <button type="button" className="a2-more" onClick={() => setNoticeOpen((v) => !v)}>
              {noticeOpen ? '접기 ▴' : '통지서 전체 보기 ▾'}
            </button>
          </NoticeUnfold>
        </div>

        <Pop i={4}>
          <div className="a2-stack">
            <p className="a2-link-label">{friend}님께 이 링크를 보내 주십시오</p>
            <div className="a2-link">{link}</div>
            <Button full color="red" onClick={copy}>
              링크 복사
            </Button>
            {canShare ? (
              <Button full variant="outline" color="red" onClick={share}>
                공유하기
              </Button>
            ) : null}
          </div>
        </Pop>

        <Pop i={5}>
          <Tracker item={track} friend={friend} />
        </Pop>
        <Pop i={6}>
          <p className="sd-next-note">
            친구가 답례하면 메시지함에서 합체 결과를 볼 수 있습니다. 기다리는 동안 다음 단계로 이동해 주십시오.
          </p>
        </Pop>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={() => navigate(paths.review)}>
          다음
        </Button>
      </BottomCTA>
    </Page>
  )
}
