import './deptbar.css'

// 모든 화면이 "북극 산타 본부" 한 조직 안의 일이라는 것을 보여주는 상단 표시
const DEPTS = {
  hr: { name: '산타 인사팀', desc: '채용 · 발령 · 제보' },
  hospital: { name: '북극의원', desc: '염장 면역 검사' },
  post: { name: '북극 우체국', desc: '반쪽 배달 · 익명 매칭' },
  plaza: { name: '산타 광장', desc: '트리 꾸미기 · 동상' },
} as const

export type Dept = keyof typeof DEPTS

export function DeptBar({ dept, step }: { dept: Dept; step?: string }) {
  const d = DEPTS[dept]
  return (
    <div className={`deptbar deptbar--${dept}`}>
      <span className="deptbar__hq">북극 산타 본부</span>
      <span className="deptbar__sep">›</span>
      <strong className="deptbar__name">{d.name}</strong>
      {step && <span className="deptbar__step">{step}</span>}
    </div>
  )
}
