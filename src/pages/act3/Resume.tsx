import { motion } from 'motion/react'
import { getSanta } from '../../lib/session'
import { navigate } from '../../lib/router'
import { paths } from '../../lib/routes'
import { Page, Button, BottomCTA, DeptBar } from '../../components/ui'
import { SantaMascot } from '../../components/art'
import { Pop, Float } from './fx'
import { STEPS, clearProgress, resumeTarget } from './progress'
import './Resume.css'

/** 다시 접속한 산타에게 보여 주는 "이어서 하기" 화면 */
export default function Resume({ onRestart }: { onRestart: () => void }) {
  const santa = getSanta()
  const target = resumeTarget()
  if (!santa || !target) return null
  const done = santa.promoted

  const restart = () => {
    if (!window.confirm('이 기기에 저장된 진행 기록이 지워집니다. 처음부터 다시 지원할까요?')) return
    clearProgress()
    onRestart()
  }

  return (
    <Page bg="snow">
      <DeptBar dept="hr" />
      <div className="resume">
        <Pop>
          <div className="resume-hero">
            <Float>
              <SantaMascot size={96} mood="wink" />
            </Float>
            <span className="resume-eyebrow">재출근 확인</span>
            <h1 className="resume-title">
              다시 오셨군요,
              <br />
              {santa.codename}님
            </h1>
            <p className="resume-sub">
              {done ? '정식 산타 발령까지 모두 마치셨습니다.' : '지난번 업무를 멈춘 곳부터 이어서 진행할 수 있습니다.'}
            </p>
          </div>
        </Pop>

        <Pop delay={0.15}>
          <section className="resume-card">
            <p className="resume-card-title">업무 진행 현황</p>
            <ol className="resume-steps">
              {STEPS.map((label, i) => {
                const state = done || i < target.step ? 'done' : i === target.step ? 'now' : 'todo'
                return (
                  <motion.li
                    key={label}
                    className={`resume-step resume-step--${state}`}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 320, damping: 20 }}
                  >
                    <span className="resume-dot" aria-hidden>
                      {state === 'done' ? '✓' : i + 1}
                    </span>
                    <span className="resume-label">{label}</span>
                    {state === 'now' && <b className="resume-here">여기서 멈춤</b>}
                  </motion.li>
                )
              })}
            </ol>
          </section>
        </Pop>

        <Pop delay={0.3}>
          <button className="resume-link" onClick={() => navigate(paths.plaza)}>
            산타 광장 구경하기
          </button>
        </Pop>
      </div>

      <BottomCTA>
        <div className="resume-cta">
          <Button full color="red" onClick={() => navigate(target.path)}>
            {done ? '내 발령 공문 보기' : `이어서 하기 · ${STEPS[target.step]}`}
          </Button>
          <Button full variant="ghost" color="green" onClick={restart}>
            처음부터 다시 지원하기
          </Button>
        </div>
      </BottomCTA>
    </Page>
  )
}
