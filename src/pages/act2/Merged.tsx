import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import type { Exchange } from '../../lib/types'
import { BottomCTA, Button, Page } from '../../components/ui'
import { GiftMerge, NoticeUnfold, confettiBurst } from '../../components/motion'
import { CountUp, EmptyState, Head, Sparkles, Wait, stripNoticeTitle } from './shared'
import { HalfGiftArt } from '../../components/art'

export default function Merged({ token }: { token: string }) {
  const [ex, setEx] = useState<Exchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [merged, setMerged] = useState(false)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let alive = true
    api
      .getExchange(token)
      .then((e) => alive && setEx(e))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [token, tries])

  const onDone = useCallback(() => {
    setMerged(true)
    confettiBurst()
  }, [])

  if (!ex || !ex.toGift) {
    return (
      <Page bg="snow">
        {failed ? (
          <EmptyState
            title="선물을 찾지 못했습니다"
            sub="산타 창고에서 해당 선물이 조회되지 않습니다. 다시 한 번 뒤져 보겠습니다."
            action="다시 찾아보기"
            onAction={() => {
              setFailed(false)
              setTries((n) => n + 1)
            }}
          />
        ) : ex ? (
          <EmptyState
            title="아직 반쪽이 도착하지 않았습니다"
            sub="상대의 답례가 접수되면 선물이 완성됩니다. 산타 인사팀이 독촉 중입니다."
            action="통지서 화면으로"
            onAction={() => navigate(`/share/${token}`)}
          />
        ) : (
          <Wait message="선물을 꺼내는 중입니다" />
        )}
      </Page>
    )
  }

  const matchScore = 80 + (Array.from(ex.completedName ?? ex.fromGift.name).reduce((a, c) => a + c.charCodeAt(0), 0) % 21)
  const toName = ex.toSanta?.codename ?? '산타 본부'

  return (
    <Page bg="snow">
      <div className="a2-body">
        <Head eyebrow="선물 완성" mood={merged ? 'happy' : 'shock'} title={merged ? '두 반쪽이 하나가 되었습니다' : '두 반쪽을 합치는 중입니다'} />

        {!merged ? <GiftMerge left={ex.fromGift} right={ex.toGift} onDone={onDone} /> : null}

        {merged ? (
          <>
            <motion.div
              className="a2-final"
              initial={{ opacity: 0, scale: 0.6, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              whileTap={{ scaleX: 1.04, scaleY: 0.94 }}
              transition={{ type: 'spring', stiffness: 300, damping: 12, mass: 0.9 }}
            >
              <Sparkles count={8} />
              <span className="a2-idle a2-pair">
                <HalfGiftArt type={ex.fromGift.type} size={84} side="left" />
                <HalfGiftArt type={ex.toGift.type} size={84} side="right" />
              </span>
              <span className="a2-final-label">완성 선물</span>
              <h2 className="a2-final-name">{ex.completedName}</h2>
              <p className="a2-final-story">{ex.completedStory}</p>
              <div className="a2-codenames">
                <b>{ex.fromSanta.codename}</b>
                <span>+</span>
                <b>{toName}</b>
              </div>
              <div className="a2-match">
                인사팀 산정 궁합 적합도 <b><CountUp to={matchScore} suffix="%" /></b>
              </div>
            </motion.div>

            {ex.counterNotice ? (
              <NoticeUnfold title="맞제보 통지서">
                <p className="a2-notice">{stripNoticeTitle(ex.counterNotice)}</p>
              </NoticeUnfold>
            ) : null}

            <motion.p
              className="a2-next"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.8, type: 'spring', stiffness: 300, damping: 14 }}
            >
              반쪽은 채웠는데, 아직 선물 받을 사람이 없는 사람들이 있다
            </motion.p>
          </>
        ) : null}
      </div>

      {merged ? (
        <BottomCTA>
          <div className="a2-cta">
            <Button full color="red" onClick={() => navigate('/donate')}>
              인사팀 공지 확인
            </Button>
            <Button full variant="ghost" color="green" onClick={() => navigate('/gift')}>
              또 다른 솔로 친구 제보하기
            </Button>
          </div>
        </BottomCTA>
      ) : null}
    </Page>
  )
}
