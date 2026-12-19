import type { Tier } from '../../lib/types'
import { StatueArt } from '../../components/art'
import './StatueFigure.css'

const PX = { s: 72, m: 120, l: 168 }

export default function StatueFigure({ tier, size = 'm' }: { tier: Tier; size?: 's' | 'm' | 'l' }) {
  return (
    <div className={`statue statue-${size}${tier === '황금' ? ' statue-gold' : ''}`} role="img" aria-label={`${tier} 동상`}>
      <StatueArt size={PX[size]} tier={tier} />
    </div>
  )
}
