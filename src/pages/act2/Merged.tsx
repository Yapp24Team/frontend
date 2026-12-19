import { useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import type { Exchange } from '../../lib/types'
import { BottomCTA, Button, DeptBar, Page } from '../../components/ui'
import { GiftMerge, NoticeUnfold, Stamp, confettiBurst } from '../../components/motion'
import { CountUp, EmptyState, Head, Pop, Sparkles, Wait, stripNoticeTitle } from './shared'
import { HalfGiftArt, PairGiftArt } from '../../components/art'
import { getSanta } from '../../lib/session'
import { useProgress } from '../act3/progress'

export default function Merged({ token }: { token: string }) {
  const [ex, setEx] = useState<Exchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [merged, setMerged] = useState(false)
  const [tries, setTries] = useState(0)
  const [step, setStep] = useState<'gift' | 'next'>('gift')
  // 이어하기: 합체 화면은 이 주소로, 떡밥 화면까지 봤으면 후원 직전(/donate)으로 저장
  useProgress(getSanta() ? (step === 'next' ? '/donate' : `/merged/${token}`) : null)

  const goStep = (s: 'gift' | 'next') => {
    setStep(s)
    window.scrollTo({ top: 0 })
  }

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
        <DeptBar dept="hr" step="4/5" />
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

  if (ex.matched === false) {
    return (
      <Page bg="snow">
        <DeptBar />
        <div className="a2-body">
          <Head eyebrow="짝이 달라요" mood="sad" title="짝이 맞지 않았습니다" sub="다른 친구와 다시 합쳐보세요" />
          <Pop i={1}>
            <div className="a2-rv-miss">
              <div>
                <HalfGiftArt type={ex.fromGift.type} size={96} side="left" />
                <b>{ex.fromGift.name}</b>
                <span>내 반쪽</span>
              </div>
              <div>
                <HalfGiftArt type={ex.toGift.type} size={96} side="right" />
                <b>{ex.toGift.name}</b>
                <span>친구 반쪽</span>
              </div>
            </div>
          </Pop>
        </div>
        <BottomCTA>
          <div className="a2-cta">
            <Button full color="red" onClick={() => navigate('/gift')}>
              다른 친구에게 보내기
            </Button>
          </div>
        </BottomCTA>
      </Page>
    )
  }

  const matchScore = 80 + (Array.from(ex.completedName ?? ex.fromGift.name).reduce((a, c) => a + c.charCodeAt(0), 0) % 21)
  const toName = ex.toSanta?.codename ?? '산타 본부'
  const toDesc = /^익명의 산타/.test(toName)
    ? `북극 우체국이 이어준 ${toName}`
    : toName === '북극 우체국'
      ? '북극 우체국 보관 반쪽'
      : toName

  if (step === 'next') return <NextStep onBack={() => goStep('gift')} />

  return (
    <Page bg="snow">
      <DeptBar dept="hr" step="4/5" />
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
                {ex.fromGift.type === ex.toGift.type ? (
                  <PairGiftArt type={ex.fromGift.type} size={150} />
                ) : (
                  <>
                    <HalfGiftArt type={ex.fromGift.type} size={96} side="left" />
                    <HalfGiftArt type={ex.toGift.type} size={96} side="right" />
                  </>
                )}
              </span>
              <span className="a2-final-label">완성 선물</span>
              <h2 className="a2-final-name">{ex.completedName}</h2>
              <p className="a2-final-story">{ex.completedStory}</p>
              <div className="a2-codenames">
                <b>{ex.fromSanta.codename}</b>
                <span>+</span>
                <b>{toDesc}</b>
              </div>
              <div className="a2-match">
                인사팀 산정 궁합 적합도 <b><CountUp to={matchScore} suffix="%" /></b>
              </div>
            </motion.div>

            {ex.counterNotice ? (
              <div className="a2-notice-gap">
                <NoticeUnfold title="맞제보 통지서">
                  <p className="a2-notice">{stripNoticeTitle(ex.counterNotice)}</p>
                </NoticeUnfold>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {merged ? (
        <BottomCTA>
          <div className="a2-cta">
            <Button full color="red" onClick={() => goStep('next')}>
              그런데, 인사팀에서 연락이 왔습니다
            </Button>
            <Button full variant="ghost" color="green" onClick={() => navigate('/gift')}>
              또 다른 솔로 친구 제보
            </Button>
          </div>
        </BottomCTA>
      ) : null}
    </Page>
  )
}

/** 후원 직전 단계: 아직 정식 산타가 아니라는 떡밥 */
function NextStep({ onBack }: { onBack: () => void }) {
  const rows = [
    { label: '입사 면접', state: '통과', ok: true },
    { label: '반쪽 선물 완성', state: '완료', ok: true },
    { label: '배달 실적', state: '0건', ok: false },
  ]
  return (
    <Page bg="snow">
      <div className="a2-body">
        <Head eyebrow="산타 인사팀 · 긴급" mood="shock" title="잠깐, 아직 끝나지 않았습니다" />

        <Pop i={1}>
          <section className="a2-review">
            <p className="a2-review-title">정식 산타 채용 심사표</p>
            <ul className="a2-review-list">
              {rows.map((r, i) => (
                <motion.li
                  key={r.label}
                  className={r.ok ? 'ok' : 'no'}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.35, type: 'spring', stiffness: 320, damping: 18 }}
                >
                  <span className="a2-review-mark" aria-hidden>
                    {r.ok ? '✓' : '✕'}
                  </span>
                  <span className="a2-review-label">{r.label}</span>
                  <b>{r.state}</b>
                </motion.li>
              ))}
            </ul>
            <div className="a2-review-stamp">
              <Stamp text="보류" delay={1.6} />
            </div>
          </section>
        </Pop>

        <div className="a2-story">
          {[
            '산타가 쓰러진 사이, 배달 명단 맨 아래에 아직 이름이 남아 있습니다.',
            '올해 크리스마스, 누구에게도 선물을 받지 못할 사람들입니다.',
            '당신에게는 반쪽을 채워 줄 친구가 있었지만, 이들에게는 그 반쪽조차 없습니다.',
          ].map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.2 + i * 0.7, duration: 0.5, ease: 'easeOut' }}
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.p
          className="a2-next"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 4.4, type: 'spring', stiffness: 300, damping: 14 }}
        >
          반쪽은 채웠는데, 아직 선물 받을 사람이 없는 사람들이 있다
        </motion.p>
      </div>

      <BottomCTA>
        <div className="a2-cta">
          <Button full color="red" onClick={() => navigate('/donate')}>
            마지막 관문: 인사팀 공지 확인
          </Button>
          <Button full variant="ghost" color="green" onClick={onBack}>
            완성 선물 다시 보기
          </Button>
        </div>
      </BottomCTA>
    </Page>
  )
}
