import { useEffect } from 'react'
import { motion } from 'motion/react'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getLastToken, getSanta } from '../../lib/session'
import { BottomCTA, Button, DeptBar, Page } from '../../components/ui'
import { Stamp } from '../../components/motion'
import { useProgress } from '../act3/progress'
import { Head, Pop } from './shared'

/**
 * 정식 채용 심사 보류. 후원 직전에 아직 정식 산타가 아니라는 것을 알린다.
 * 링크를 막 공유한 사람(답례 전)과 선물을 완성한 사람이 모두 거치므로, 완성 여부를 단정하지 않는다.
 */
export default function Review() {
  const santa = getSanta()
  const last = getLastToken()
  useProgress(santa ? paths.review : null)

  useEffect(() => {
    if (!santa) navigate(paths.recruit, true)
  }, [santa])

  if (!santa) return null

  const rows = [
    { label: '입사 면접', state: '통과', ok: true },
    { label: '반쪽 선물 보내기', state: '완료', ok: true },
    { label: '배달 실적', state: '0건', ok: false },
  ]
  return (
    <Page bg="snow">
      <DeptBar dept="hr" />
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
            '당신에게는 반쪽을 나눌 친구가 있었지만, 이들에게는 그 반쪽조차 없습니다.',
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
          반쪽은 보냈는데, 아직 선물 받을 사람이 없는 사람들이 있다
        </motion.p>
      </div>

      <BottomCTA>
        <div className="a2-cta">
          <Button full color="red" onClick={() => navigate(paths.donate)}>
            마지막 관문: 인사팀 공지 확인
          </Button>
          {last && (
            <Button full variant="ghost" color="green" onClick={() => navigate(paths.merged(last))}>
              내 반쪽 선물 보기
            </Button>
          )}
        </div>
      </BottomCTA>
    </Page>
  )
}
