import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { giftImage, type Exchange, type GiftType } from '../../../lib/types'
import { DeptBar, Page } from '../../../components/ui'
import { Mascot } from '../shared'
import './send.css'

const MIN_MS = 2500
const ARRIVE_MS = 1600

const STAGE_MSG = [
  '창구에서 반쪽을 접수하고 있습니다',
  '분류 벨트 위로 반쪽이 이동 중입니다',
  '가장 잘 맞는 반쪽을 찾는 중입니다',
]

/**
 * 북극 우체국 연출. task 를 실행하는 동안 접수, 분류, 탐색, 도착 순으로 보여준다.
 * task 는 마운트 시 한 번만 실행된다. 최소 2.5초 보여준 뒤 도착 문구를 띄우고 onDone 을 호출한다.
 */
export function PostOffice({
  type,
  task,
  onDone,
  onError,
}: {
  type: GiftType
  task: () => Promise<Exchange>
  onDone: (ex: Exchange) => void
  onError: (e: unknown) => void
}) {
  const [stage, setStage] = useState(0)
  const [result, setResult] = useState<Exchange | null>(null)
  const started = useRef(false)
  const alive = useRef(true)
  const cb = useRef({ onDone, onError })
  cb.current = { onDone, onError }

  useEffect(() => {
    alive.current = true
    const timers: number[] = []
    if (!started.current) {
      started.current = true
      const t0 = Date.now()
      timers.push(window.setTimeout(() => alive.current && setStage((s) => Math.max(s, 1)), 900))
      timers.push(window.setTimeout(() => alive.current && setStage((s) => Math.max(s, 2)), 1800))
      task()
        .then((ex) => {
          const wait = Math.max(0, MIN_MS - (Date.now() - t0))
          window.setTimeout(() => {
            if (!alive.current) return
            setResult(ex)
            setStage(3)
            window.setTimeout(() => alive.current && cb.current.onDone(ex), ARRIVE_MS)
          }, wait)
        })
        .catch((e) => alive.current && cb.current.onError(e))
    }
    return () => {
      alive.current = false
      timers.forEach((t) => window.clearTimeout(t))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const codename = result?.toSanta?.codename ?? '북극 우체국'
  const last = codename.charCodeAt(codename.length - 1)
  const batchim =
    last >= 0xac00 && last <= 0xd7a3 ? (last - 0xac00) % 28 !== 0 : '013678'.includes(codename[codename.length - 1])
  const josa = batchim ? '이' : '가'

  return (
    <Page bg="snow">
      <DeptBar dept="post" />
      <div className="sd-office">
        <h1 className="sd-office-title">북극 우체국</h1>
        <div className="sd-window" aria-hidden>
          <span className="sd-window-label">{stage === 0 ? '접수 창구' : '분류 벨트'}</span>
          <div className="sd-belt" />
          <motion.div
            className="sd-parcel"
            initial={{ x: 120, y: -20, opacity: 0 }}
            animate={
              stage === 0
                ? { x: 120, y: 0, opacity: 1 }
                : stage === 1
                  ? { x: 220, y: 0, opacity: 1 }
                  : stage === 2
                    ? { x: [120, 180, 120], y: 0, opacity: 1 }
                    : { x: 120, y: -6, opacity: 1, scale: 1.2 }
            }
            transition={stage === 2 ? { duration: 1.4, repeat: Infinity } : { type: 'spring', stiffness: 120, damping: 14 }}
          >
            <img src={giftImage(type, 'half')} alt="접수된 반쪽 선물" />
          </motion.div>
        </div>
        {stage < 3 ? (
          <>
            <p className="sd-office-msg">{STAGE_MSG[stage]}</p>
            <span className="sd-search" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </>
        ) : (
          <>
            <Mascot mood="happy" size={72} hop />
            <motion.div
              className="sd-arrive"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            >
              {codename}{josa} 보낸 반쪽이 도착했습니다
            </motion.div>
          </>
        )}
        <p className="sd-office-msg">당신의 반쪽도 누군가에게 배달됩니다</p>
      </div>
    </Page>
  )
}
