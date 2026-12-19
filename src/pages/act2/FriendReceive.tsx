import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../../lib/api'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { getSanta, setLastToken, setPendingToken } from '../../lib/session'
import type { Exchange } from '../../lib/types'
import { BottomCTA, Button, DeptBar, Page, TextField, toast } from '../../components/ui'
import { EmptyState, Wait, stripNoticeTitle } from './shared'

export default function FriendReceive({ token }: { token: string }) {
  const [ex, setEx] = useState<Exchange | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  const [nickname, setNickname] = useState(() => localStorage.getItem('nickname') ?? '')
  const [showNotice, setShowNotice] = useState(false)

  useEffect(() => {
    api.openExchange(token, getSanta()?.id).catch(() => {})
  }, [token])

  useEffect(() => {
    let alive = true
    const santa = getSanta()
    api
      .getExchange(token)
      .then((e) => {
        if (!alive) return
        if (santa && e.fromSanta.id === santa.id) {
          setLastToken(token)
          navigate(paths.sent(token), true)
          return
        }
        if (e.completed) {
          setLastToken(token)
          navigate(paths.merged(token), true)
          return
        }
        if (santa) {
          navigate(paths.open(token), true)
          return
        }
        setFailed(false)
        setEx(e)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [token, tries])

  if (!ex && failed) {
    return (
      <Page bg="snow">
        <EmptyState
          title="선물상자를 찾지 못했어요"
          sub="링크가 잘못되었거나 만료되었을 수 있어요."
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
        <Wait message="선물상자가 도착하는 중" />
      </Page>
    )
  }

  const apply = () => {
    const name = nickname.trim()
    if (!name) return toast('닉네임을 입력해 주세요.')
    try {
      localStorage.setItem('nickname', name)
    } catch {
      // 저장 실패해도 진행
    }
    setPendingToken(token)
    // 스토리 → 채용 공고 → 면접 순서로 간다. 닉네임은 공고 화면에 채워져 있다
    navigate(paths.story)
  }

  return (
    <Page bg="snow">
      <DeptBar />
      <div className="a2-body a2-fr">
        <motion.p
          className="a2-fr-from"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <b>{ex.fromSanta.codename}</b>
          <span>님이 선물상자를 보냈어요</span>
        </motion.p>

        <motion.img
          className="a2-fr-box"
          src="/figma/prop-giftbox.png"
          alt="선물상자"
          initial={{ opacity: 0, scale: 0.5, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 12 }}
        />

        <p className="a2-fr-lock">
          열려면 <b>산타 자격</b>이 필요해요!
          <br />
          당신도 산타의 자격이 있어요
        </p>

        <div className="a2-fr-form">
          <TextField label="닉네임" value={nickname} onChange={setNickname} maxLength={10} placeholder="산타로 불릴 이름" onEnter={apply} />
        </div>

        {ex.notice ? (
          <div className="a2-fr-notice">
            <button type="button" className="a2-fr-toggle" onClick={() => setShowNotice((v) => !v)}>
              {showNotice ? '통지서 접기' : '통지서 보기'}
            </button>
            {showNotice ? <p className="a2-notice">{stripNoticeTitle(ex.notice)}</p> : null}
          </div>
        ) : null}
      </div>
      <BottomCTA>
        <Button full color="red" onClick={apply}>
          자격 심사 받기
        </Button>
      </BottomCTA>
    </Page>
  )
}
