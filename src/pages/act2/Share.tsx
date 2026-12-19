import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import { navigate, shareUrl } from '../../lib/router'
import { getGift, getSanta, setLastToken } from '../../lib/session'
import type { Exchange } from '../../lib/types'
import { BottomCTA, Button, Page, toast } from '../../components/ui'
import { NoticeUnfold } from '../../components/motion'
import { Dots, EmptyState, Head, Pop, Wait, errMsg, stripNoticeTitle } from './shared'

export default function Share({ token }: { token: string }) {
  const santa = getSanta()
  const [ex, setEx] = useState<Exchange | null>(null)
  const [hqBusy, setHqBusy] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    const load = async () => {
      try {
        const e = await api.getExchange(token)
        if (!alive.current) return
        setEx(e)
        setFailed(false)
        if (e.completed) {
          setLastToken(token)
          navigate(`/merged/${token}`, true)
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
      await navigator.share({ title: '산타도 솔로야', text: `[산타 인사팀] ${friend}님, 솔로로 제보되셨습니다`, url: link })
    } catch {
      // 사용자가 공유 창을 닫은 경우
    }
  }

  const goHq = async () => {
    const gift = getGift()
    if (!santa || !gift) return toast('반쪽 선물을 먼저 만들어 주십시오.')
    setHqBusy(true)
    try {
      const fresh = await api.createExchange({ santaId: santa.id, giftId: gift.id })
      const done = await api.hq(fresh.token)
      setLastToken(done.token)
      navigate(`/merged/${done.token}`)
    } catch (e) {
      toast(errMsg(e))
      setHqBusy(false)
    }
  }

  if (hqBusy) {
    return (
      <Page bg="snow">
        <Wait message="산타 본부가 어울리는 반쪽을 찾는 중입니다" />
      </Page>
    )
  }

  if (!ex && failed) {
    return (
      <Page bg="snow">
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
        <Wait message="통지서를 불러오는 중입니다" />
      </Page>
    )
  }

  return (
    <Page bg="snow">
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
          <div className="a2-wait">
            <Dots />
            <strong>{friend}님의 반쪽을 기다리는 중</strong>
            <span>답례하면 자동으로 선물이 완성됩니다</span>
          </div>
        </Pop>
      </div>
      <BottomCTA>
        <Button full variant="outline" color="green" onClick={goHq}>
          기다리지 않고 산타 본부와 먼저 교환
        </Button>
      </BottomCTA>
    </Page>
  )
}
