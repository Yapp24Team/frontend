import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import type { Exchange } from '../../lib/types'
import { BottomCTA, Button, Page } from '../../components/ui'
import { NoticeUnfold } from '../../components/motion'
import { EmptyState, GiftCard, Head, Pop, Sparkles, Wait, stripNoticeTitle } from './shared'

export default function FriendReceive({ token }: { token: string }) {
  const santa = getSanta()
  const [ex, setEx] = useState<Exchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let alive = true
    api
      .getExchange(token)
      .then((e) => {
        if (!alive) return
        if (santa && e.fromSanta.id === santa.id) {
          setLastToken(token)
          navigate(`/share/${token}`, true)
          return
        }
        setFailed(false)
        setEx(e)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [token, santa, tries])

  if (!ex && failed) {
    return (
      <Page bg="snow">
        <EmptyState
          title="통지서를 찾지 못했습니다"
          sub="링크가 잘못되었거나, 통지서가 이미 눈에 파묻혔을 수 있습니다."
          action="다시 시도"
          onAction={() => {
            setFailed(false)
            setTries((n) => n + 1)
          }}
        />
      </Page>
    )
  }

  if (!ex) {
    return (
      <Page bg="snow">
        <Wait message="통지서를 열어보는 중입니다" />
      </Page>
    )
  }

  if (ex.completed && ex.toGift) {
    return (
      <Page bg="snow">
        <div className="a2-body">
          <Head eyebrow="교환 완료" mood="happy" title="이미 완성된 선물입니다" sub="두 반쪽이 만나 하나의 선물이 되었습니다." />
          <Pop i={1}>
            <div className="a2-final">
              <Sparkles />
              <span className="a2-final-label">완성 선물</span>
              <h2 className="a2-final-name">{ex.completedName}</h2>
              <p className="a2-final-story">{ex.completedStory}</p>
            </div>
          </Pop>
        </div>
        <BottomCTA>
          <Button
            full
            color="red"
            onClick={() => {
              setLastToken(token)
              navigate(`/merged/${token}`)
            }}
          >
            완성 선물 보러 가기
          </Button>
        </BottomCTA>
      </Page>
    )
  }

  const go = () => {
    if (!santa) {
      setPendingToken(token)
      navigate('/')
    } else {
      navigate(`/x/${token}/reply`)
    }
  }

  return (
    <Page bg="snow">
      <div className="a2-body">
        <Head
          eyebrow="산타 인사팀"
          mood="shock"
          title={`${ex.fromSanta.codename}님이 귀하를 제보했습니다`}
          sub="통지서를 확인하고 반쪽 선물에 답례해 주십시오. 수신 거부는 접수되지 않습니다."
        />
        <NoticeUnfold title="솔로 제보 통지서">
          <p className="a2-notice">{ex.notice ? stripNoticeTitle(ex.notice) : '통지서가 도착했습니다.'}</p>
        </NoticeUnfold>
        <Pop i={5}>
          <GiftCard gift={ex.fromGift} owner={`제공: ${ex.fromSanta.codename}`} half="left" />
        </Pop>
      </div>
      <BottomCTA>
        <Button full color="red" onClick={go}>
          {santa ? '답례하고 맞제보하기' : '답례하고 맞제보하려면 임시 산타에 지원하세요'}
        </Button>
      </BottomCTA>
    </Page>
  )
}
