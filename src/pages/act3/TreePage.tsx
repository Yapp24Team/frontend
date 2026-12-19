import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import type { Tree } from '../../lib/types'
import { Page, Button, BottomCTA, Loading } from '../../components/ui'
import { SantaMascot, Ornament, PixelTree, GiftIcon } from '../../components/art'
import StatueFigure from './StatueFigure'
import { Pop, Squish, Float, CountUp } from './fx'
import './TreePage.css'

type Done = Tree['completed'][number]

// 트리 삼각형 안에 오너먼트를 겹치지 않게 배치하는 고정 슬롯 (퍼센트)
const SLOTS: [number, number][] = [
  [50, 16], [40, 28], [60, 28], [30, 42], [50, 42], [70, 42],
  [22, 58], [38, 58], [62, 58], [78, 58], [30, 74], [50, 74], [70, 74], [16, 86], [84, 86],
]
const COLORS = ['var(--red-20)', 'var(--gold-45)', 'var(--white)', 'var(--red-40)', 'var(--gold-60)']
const ORN: ('red' | 'green' | 'gold')[] = ['red', 'gold', 'green']

export default function TreePage() {
  const [tree, setTree] = useState<Tree | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<Done | null>(null)

  useEffect(() => {
    api.tree().then(setTree).catch((e: Error) => setError(e.message))
  }, [])

  return (
    <Page bg="green">
      <div className="tree-wrap">
        <Pop>
          <h1 className="tree-title">오늘의 트리</h1>
        </Pop>
        {!tree && !error && (
          <Pop className="tree-state">
            <Float>
              <SantaMascot size={104} mood="shock" />
            </Float>
            <Loading message="트리를 불러오는 중입니다" />
          </Pop>
        )}
        {error && (
          <Pop className="tree-state">
            <SantaMascot size={104} mood="sad" />
            <p className="tree-error">트리 전구가 나갔습니다. {error}</p>
            <Button onClick={() => window.location.reload()}>전구 갈아 끼우기</Button>
          </Pop>
        )}
        {tree && (
          <>
            <div className="tree-stats">
              {[
                [tree.santaCount, '오늘 트리의 산타'],
                [tree.completedCount, '완성된 선물'],
                [tree.statueCount, '세워진 동상'],
              ].map(([n, label], i) => (
                <Pop key={label} delay={0.1 + i * 0.1} className="tree-stat">
                  <b>
                    <CountUp value={Number(n)} delay={0.2 + i * 0.1} />
                  </b>
                  <span>{label}</span>
                </Pop>
              ))}
            </div>

            <Pop delay={0.4} className="tree-stage">
              <div className="tree-star" />
              <div className="tree-body">
                <div className="tree-tier t1" />
                <div className="tree-tier t2" />
                <div className="tree-tier t3" />
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={i}
                    className="tree-bulb"
                    style={{
                      left: `${SLOTS[i % SLOTS.length][0] + ((i * 7) % 9) - 4}%`,
                      top: `${SLOTS[(i * 5) % SLOTS.length][1] + 3}%`,
                      animationDelay: `${(i % 5) * 0.4}s`,
                      background: COLORS[i % COLORS.length],
                    }}
                  />
                ))}
                {tree.completed.slice(0, SLOTS.length).map((g, i) => (
                  <Squish
                    key={`${g.name}-${i}`}
                    className="tree-orn"
                    ariaLabel={g.name}
                    style={{
                      left: `${SLOTS[i][0]}%`,
                      top: `${SLOTS[i][1]}%`,
                    }}
                    onClick={() => setOpen(g)}
                  >
                    <span className="tree-orn-in" style={{ animationDelay: `${(i % 4) * 0.3}s` }}>
                      <Ornament size={32} color={ORN[i % ORN.length]} />
                    </span>
                  </Squish>
                ))}
              </div>
              <div className="tree-trunk" />
              <div className="tree-ground" />
            </Pop>

            {tree.completed.length === 0 && (
              <Pop delay={0.6} className="tree-empty-box">
                <PixelTree size={72} />
                <p className="tree-empty">아직 걸린 선물이 없습니다. 트리가 심심해하고 있습니다.</p>
              </Pop>
            )}
            {tree.completed.length > 0 && <p className="tree-hint">오너먼트를 눌러 선물 이야기를 확인하세요</p>}

            <h2 className="tree-h2">정식 산타 동상</h2>
            {tree.statues.length === 0 ? (
              <Pop delay={0.7} className="tree-empty-box">
                <SantaMascot size={88} mood="sad" />
                <p className="tree-empty">아직 세워진 동상이 없습니다. 첫 번째 동상의 주인공이 되어 주십시오.</p>
              </Pop>
            ) : (
              <ul className="tree-statues">
                {tree.statues.map((s, i) => (
                  <li key={s.id}>
                    <Pop delay={0.6 + Math.min(i, 8) * 0.07} className="tree-statue">
                      <StatueFigure tier={s.tier} size="s" />
                      <p className="tree-statue-name">{s.codename}</p>
                      <p className="tree-statue-epi">{s.epitaph}</p>
                    </Pop>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <BottomCTA>
        <Button full onClick={() => navigate('/')}>
          나도 산타 지원하기
        </Button>
      </BottomCTA>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="tree-dim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(null)}
            />
            <motion.div
              className="tree-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="tree-sheet-icon">
                <GiftIcon size={64} rarity="희귀" half="full" />
              </div>
              <p className="tree-sheet-tag">완성된 선물</p>
              <h3 className="tree-sheet-name">{open.name}</h3>
              <p className="tree-sheet-story">{open.story}</p>
              {open.codenames.length > 0 && <p className="tree-sheet-by">{open.codenames.join(' + ')}</p>}
              <Button full variant="outline" onClick={() => setOpen(null)}>
                닫기
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Page>
  )
}
