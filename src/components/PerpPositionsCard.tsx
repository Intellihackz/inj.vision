import { Card } from './Card'
import type { PerpPosition } from '../lib/injective'

interface Props { positions: PerpPosition[] }

export function PerpPositionsCard({ positions }: Props) {
  return (
    <Card title="Perp Positions" count={positions.length} empty="No open perpetual positions">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {positions.map((p, i) => {
          const pnlNum = parseFloat(p.unrealizedPnl.replace(/,/g, ''))
          const isLong = p.direction === 'long'
          return (
            <div key={i} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.01em' }}>{p.ticker}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: isLong ? 'var(--green-bg)' : 'var(--red-bg)', color: isLong ? 'var(--green)' : 'var(--red)', letterSpacing: '0.06em' }}>
                    {p.direction.toUpperCase()}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '14px', fontFamily: 'ui-monospace, Consolas, monospace', fontWeight: 700, color: pnlNum >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {pnlNum >= 0 ? '+' : ''}{p.unrealizedPnl}
                  </span>
                  <span style={{ fontSize: '11px', color: pnlNum >= 0 ? 'var(--green)' : 'var(--red)', opacity: 0.7, marginLeft: '4px' }}>({p.unrealizedPnlPct})</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px' }}>
                <F label="Size" value={p.quantity} />
                <F label="Entry" value={p.entryPrice} />
                <F label="Mark" value={p.markPrice} bright />
                <F label="Margin" value={p.margin} />
                <F label="Margin Ratio" value={p.marginRatio} />
                <F label="Liq. Price" value={p.liquidationPrice} warn />
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

function F({ label, value, bright, warn }: { label: string; value: string; bright?: boolean; warn?: boolean }) {
  return (
    <div>
      <p style={{ fontSize: '10px', color: 'var(--text-3)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: warn ? 'var(--orange)' : bright ? 'var(--text)' : 'var(--text-2)', margin: 0 }}>{value}</p>
    </div>
  )
}
