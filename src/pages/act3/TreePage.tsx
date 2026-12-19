import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { api, ApiError } from '../../lib/api'
import { getSanta, getLastToken } from '../../lib/session'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import type { Ornament, OrnamentShape, Tree } from '../../lib/types'
import { Page, Button, BottomCTA, Loading, TextField, DeptBar, toast } from '../../components/ui'
import { SantaMascot, PixelTree } from '../../components/art'
import { Pop, Squish, Float, CountUp } from './fx'
import './TreePage.css'

const SHAPES: { id: OrnamentShape; label: string }[] = [
  { id: 'red', label: '빨강 구슬' },
  { id: 'green', label: '초록 구슬' },
  { id: 'star', label: '별' },
  { id: 'bell', label: '종' },
  { id: 'candy', label: '사탕' },
  { id: 'sock', label: '양말' },
]

const COLORS = ['var(--red-20)', 'var(--gold-45)', 'var(--white)', 'var(--red-40)', 'var(--gold-60)']

function OrnShape({ shape, size = 28 }: { shape: OrnamentShape; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 16 16', shapeRendering: 'crispEdges' as const, 'aria-hidden': true }
  const r = (x: number, y: number, w: number, h: number, c: string, k: string) => (
    <rect key={k} x={x} y={y} width={w} height={h} style={{ fill: c }} />
  )
  switch (shape) {
    case 'red':
    case 'green': {
      const c = shape === 'red' ? 'var(--red-20)' : 'var(--green-20)'
      return (
        <svg {...common}>
          {r(7, 1, 2, 3, 'var(--gold-45)', 'a')}
          {r(4, 4, 8, 10, c, 'b')}
          {r(3, 6, 10, 6, c, 'c')}
          {r(5, 6, 2, 2, 'var(--white)', 'd')}
        </svg>
      )
    }
    case 'star':
      return (
        <svg {...common}>
          {r(7, 1, 2, 14, 'var(--gold-45)', 'a')}
          {r(2, 6, 12, 3, 'var(--gold-45)', 'b')}
          {r(4, 4, 8, 7, 'var(--gold-45)', 'c')}
          {r(7, 7, 2, 2, 'var(--gold-80)', 'd')}
        </svg>
      )
    case 'bell':
      return (
        <svg {...common}>
          {r(7, 1, 2, 2, 'var(--red-20)', 'a')}
          {r(5, 3, 6, 3, 'var(--gold-45)', 'b')}
          {r(4, 6, 8, 5, 'var(--gold-45)', 'c')}
          {r(2, 11, 12, 2, 'var(--gold-30)', 'd')}
          {r(7, 13, 2, 2, 'var(--gray-10)', 'e')}
        </svg>
      )
    case 'candy':
      return (
        <svg {...common}>
          {r(6, 2, 4, 2, 'var(--white)', 'a')}
          {r(5, 3, 2, 10, 'var(--white)', 'b')}
          {r(5, 5, 2, 2, 'var(--red-20)', 'c')}
          {r(5, 9, 2, 2, 'var(--red-20)', 'd')}
          {r(9, 2, 2, 2, 'var(--red-20)', 'e')}
        </svg>
      )
    default:
      return (
        <svg {...common}>
          {r(5, 1, 6, 2, 'var(--white)', 'a')}
          {r(5, 3, 5, 7, 'var(--red-20)', 'b')}
          {r(5, 6, 5, 1, 'var(--white)', 'c')}
          {r(3, 9, 7, 4, 'var(--red-20)', 'd')}
          {r(3, 13, 7, 1, 'var(--white)', 'e')}
        </svg>
      )
  }
}

export default function TreePage() {
  const santa = getSanta()
  const [tree, setTree] = useState<Tree | null>(null)
  const [orns, setOrns] = useState<Ornament[]>([])
  const [error, setError] = useState<string | null>(null)
  const [hanging, setHanging] = useState(false)
  const [shape, setShape] = useState<OrnamentShape>('red')
  const [msg, setMsg] = useState('')
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [posting, setPosting] = useState(false)
  const [bubble, setBubble] = useState<Ornament | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const loadTree = useCallback(() => {
    api.tree().then(setTree).catch((e: Error) => setError(e.message))
  }, [])
  const loadOrns = useCallback(() => {
    api.ornaments().then((r) => setOrns(r.ornaments)).catch(() => {})
  }, [])

  useEffect(() => {
    loadTree()
    loadOrns()
    const t = setInterval(() => {
      loadOrns()
      loadTree()
    }, 5000)
    return () => clearInterval(t)
  }, [loadTree, loadOrns])

  const onTreeTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!hanging || !bodyRef.current) return
    const rect = bodyRef.current.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    setPos({ x, y })
  }

  const hang = async () => {
    if (!santa || !pos) return
    setPosting(true)
    try {
      const o = await api.hangOrnament({ santaId: santa.id, shape, message: msg.trim(), x: pos.x, y: pos.y })
      setOrns((prev) => [...prev, o])
      setPos(null)
      setMsg('')
      setHanging(false)
      toast('오너먼트가 트리에 걸렸습니다. 인사팀이 못 본 척합니다.')
      loadTree()
    } catch (e) {
      if (e instanceof ApiError || e instanceof Error) toast(e.message)
    } finally {
      setPosting(false)
    }
  }

  return (
    <Page bg="green">
      <DeptBar dept="plaza" />
      <div className="tree-wrap">
        <Pop>
          <h1 className="tree-title">산타 광장</h1>
        </Pop>
        {!tree && !error && (
          <Pop className="tree-state">
            <Float>
              <SantaMascot size={104} mood="shock" />
            </Float>
            <Loading message="광장을 불러오는 중입니다" mascot={false} />
          </Pop>
        )}
        {error && !tree && (
          <Pop className="tree-state">
            <SantaMascot size={104} mood="sad" />
            <p className="tree-error">트리 전구가 나갔습니다. {error}</p>
            <Button onClick={() => window.location.reload()}>전구 갈아 끼우기</Button>
          </Pop>
        )}
        {tree && (
          <>
            <div className="tree-stats tree-stats4">
              {[
                [tree.santaCount, '산타'],
                [tree.completedCount, '완성 선물'],
                [tree.ornamentCount, '오너먼트'],
              ].map(([n, label], i) => (
                <Pop key={label} delay={0.1 + i * 0.08} className="tree-stat">
                  <b>
                    <CountUp value={Number(n)} delay={0.2 + i * 0.1} />
                  </b>
                  <span>{label}</span>
                </Pop>
              ))}
            </div>

            {(
              <>
                <Pop delay={0.1} className="tree-stage">
                  <div className="tree-star" />
                  <div
                    ref={bodyRef}
                    className={`tree-body ${hanging ? 'tree-body--hang' : ''}`}
                    onClick={(e) => {
                      onTreeTap(e)
                      if (!hanging) setBubble(null)
                    }}
                  >
                    <div className="tree-tier t1" />
                    <div className="tree-tier t2" />
                    <div className="tree-tier t3" />
                    {Array.from({ length: 14 }).map((_, i) => (
                      <span
                        key={i}
                        className="tree-bulb"
                        style={{
                          left: `${20 + ((i * 37) % 60)}%`,
                          top: `${15 + ((i * 53) % 70)}%`,
                          animationDelay: `${(i % 5) * 0.4}s`,
                          background: COLORS[i % COLORS.length],
                        }}
                      />
                    ))}
                    {orns.map((o) => (
                      <button
                        type="button"
                        key={o.id}
                        className="tree-orn"
                        aria-label={`${o.codename}의 오너먼트`}
                        style={{ left: `${o.x * 100}%`, top: `${o.y * 100}%` }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setBubble(bubble?.id === o.id ? null : o)
                        }}
                      >
                        <span className="tree-orn-in">
                          <OrnShape shape={o.shape} />
                        </span>
                      </button>
                    ))}
                    {pos && (
                      <span className="tree-orn tree-orn--ghost" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}>
                        <OrnShape shape={shape} />
                      </span>
                    )}
                    {bubble && (
                      <div
                        className="plaza-bubble"
                        style={{ left: `${Math.min(80, Math.max(20, bubble.x * 100))}%`, top: `${bubble.y * 100}%` }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <b>{bubble.codename}</b>
                        <span>{bubble.message || '(할 말이 없는 산타)'}</span>
                      </div>
                    )}
                  </div>
                  <div className="tree-trunk" />
                  <div className="tree-ground" />
                </Pop>

                {orns.length === 0 ? (
                  <Pop delay={0.3} className="tree-empty-box">
                    <PixelTree size={72} />
                    <p className="tree-empty">아직 걸린 오너먼트가 없습니다. 트리가 심심해하고 있습니다.</p>
                  </Pop>
                ) : (
                  <p className="tree-hint">오너먼트를 누르면 코드네임과 한마디가 나옵니다</p>
                )}

                {santa ? (
                  hanging ? (
                    <section className="plaza-panel">
                      <h2 className="plaza-panel-h">오너먼트 걸기</h2>
                      <ul className="plaza-shapes">
                        {SHAPES.map((s) => (
                          <li key={s.id}>
                            <Squish className={`plaza-shape ${shape === s.id ? 'on' : ''}`} ariaPressed={shape === s.id} ariaLabel={s.label} onClick={() => setShape(s.id)}>
                              <OrnShape shape={s.id} size={30} />
                              <span>{s.label}</span>
                            </Squish>
                          </li>
                        ))}
                      </ul>
                      <TextField label="한마디 (30자)" value={msg} onChange={setMsg} maxLength={30} placeholder="메리 솔로마스" />
                      <p className="plaza-guide">{pos ? '위치를 바꾸려면 트리를 다시 누르세요' : '걸고 싶은 자리를 트리에서 눌러 주세요'}</p>
                      <div className="plaza-actions">
                        <Button full variant="outline" onClick={() => { setHanging(false); setPos(null) }}>
                          취소
                        </Button>
                        <Button full disabled={!pos} loading={posting} onClick={hang}>
                          여기에 걸기
                        </Button>
                      </div>
                    </section>
                  ) : (
                    <Button full onClick={() => setHanging(true)}>
                      오너먼트 걸기
                    </Button>
                  )
                ) : (
                  <Button full onClick={() => navigate(paths.home)}>
                    산타로 지원하고 오너먼트 걸기
                  </Button>
                )}
              </>
            )}

          </>
        )}
      </div>

      {santa ? (
        // 광장은 끝이 아니라 허브다. 다른 솔로 친구에게 또 보내거나 처음으로 돌아갈 수 있게 한다
        <BottomCTA>
          <Button full color="red" onClick={() => navigate(paths.gift)}>
            다른 솔로 친구에게 반쪽 보내기
          </Button>
          <div className="tp-nav">
            <Button full variant="outline" color="green" onClick={() => navigate(paths.home)}>
              홈으로
            </Button>
            {getLastToken() && (
              <Button full variant="outline" color="green" onClick={() => navigate(paths.share(getLastToken()!))}>
                내 제보 현황
              </Button>
            )}
          </div>
        </BottomCTA>
      ) : (
        <BottomCTA>
          <Button full onClick={() => navigate(paths.home)}>
            나도 산타 지원하기
          </Button>
        </BottomCTA>
      )}

    </Page>
  )
}
