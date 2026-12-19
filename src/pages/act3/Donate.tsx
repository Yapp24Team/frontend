import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { getSanta, setSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { Page, Button, BottomCTA, toast, DeptBar } from '../../components/ui'
import { Stamp } from '../../components/motion'
import { SantaMascot } from '../../components/art'
import { Pop, Float } from './fx'
import './Donate.css'
import { useProgress } from './progress'
import GiftShop from './GiftShop'

// 외부 후원처. 제휴 관계 아님. 이름만 글자로 쓴다.
const PLACES = [
  {
    org: '초록우산 산타원정대',
    desc: '아이의 크리스마스 소원 이뤄주기',
    url: 'https://santa.chorogusan.or.kr',
    img: '/figma/prop-giftbox.png',
    alt: '선물 상자',
  },
  {
    org: '어르신의 안부를 묻는 우유배달',
    desc: '혼자 계신 어르신 안부 묻기',
    url: 'https://milk1009.org',
    img: '/figma/prop-bell.png',
    alt: '종',
  },
]

export default function Donate() {
  const santa = getSanta()
  useProgress(santa ? '/donate' : null)
  const [loading, setLoading] = useState(false)
  const [shop, setShop] = useState(false)

  useEffect(() => {
    if (!santa) navigate('/', true)
  }, [santa])

  if (!santa) return null
  if (shop) return <GiftShop santa={santa} onBack={() => setShop(false)} />

  const promote = async () => {
    setLoading(true)
    try {
      const s = await api.promote(santa.id)
      setSanta(s)
      navigate('/promotion')
    } catch (e) {
      toast(e instanceof Error ? e.message : '발령 처리에 실패했습니다.')
      setLoading(false)
    }
  }

  return (
    <Page bg="paper">
      <DeptBar dept="hr" step="5/5" />
      <div className="donate-wrap">
        <Pop>
          <section className="donate-notice">
            <p className="donate-notice-tag">인사팀 공지</p>
            <p className="donate-notice-body">임시 산타의 정식 채용 조건: 배달 실적 1건 이상</p>
            <div className="donate-notice-stamp">
              <Stamp text="공지" color="red" delay={0.5} />
            </div>
          </section>
        </Pop>

        <header className="donate-head">
          <Pop>
            <Float>
              <SantaMascot size={96} mood="happy" />
            </Float>
          </Pop>
          <Pop delay={0.08}>
            <h1 className="donate-title">오늘 밤 진짜 선물을 배달할 곳</h1>
            <p className="donate-desc">아래에서 마음 가는 곳을 골라 배달 실적을 채워 주십시오.</p>
          </Pop>
        </header>

        <Pop delay={0.15}>
          <button type="button" className="donate-place donate-shop" onClick={() => setShop(true)}>
            <img className="donate-place-img" src="/figma/prop-giftbox.png" alt="" />
            <span className="donate-place-text">
              <b>기프티콘으로 바로 배달하기</b>
              <span>100원부터 핫팩·양말을 사면 브랜드가 단체로 보내 드립니다</span>
            </span>
            <span className="donate-place-go">추천</span>
          </button>
        </Pop>

        <ul className="donate-places">
          {PLACES.map((p, i) => (
            <li key={p.url}>
              <Pop delay={0.2 + i * 0.1}>
                <a className="donate-place" href={p.url} target="_blank" rel="noopener noreferrer">
                  <img className="donate-place-img" src={p.img} alt={p.alt} />
                  <span className="donate-place-text">
                    <b>{p.org}</b>
                    <span>{p.desc}</span>
                  </span>
                  <span className="donate-place-go">바로가기</span>
                </a>
              </Pop>
            </li>
          ))}
        </ul>
        <p className="donate-mock">외부 페이지로 이동합니다. 본 서비스는 위 단체들과 제휴 관계가 아닙니다.</p>

        <Pop delay={0.5}>
          <p className="donate-twist">실적은 양심에 맡깁니다. 산타는 다 알고 있습니다.</p>
        </Pop>
      </div>

      <BottomCTA>
        <Button full loading={loading} onClick={promote}>
          배달 실적 보고하고 발령받기
        </Button>
      </BottomCTA>
    </Page>
  )
}
