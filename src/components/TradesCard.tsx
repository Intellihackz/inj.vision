import { Card } from './Card'
import type { Trade } from '../lib/injective'

interface Props { trades: Trade[] }

function timeAgo(ms: number): string {
  const d = Date.now() - ms, s = Math.floor(d / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`
}

export function TradesCard({ trades }: Props) {
  return (
    <Card title="Recent Trades" count={trades.length} empty="No recent trades">
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {trades.slice(0, 20).map((t, i) => {
          const isBuy = t.direction === 'buy' || t.direction === 'long'
          const hasPnl = t.pnl !== undefined && t.pnl !== null && t.pnl !== '0.0000'
          const pnlNum = hasPnl ? Number(t.pnl) : 0

          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 6px', borderBottom: i < trades.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: '3px', height: '28px', borderRadius: '3px', background: isBuy ? 'var(--green)' : 'var(--red)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>{t.ticker}</span>
                  <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.05em', background: t.type === 'perp' ? 'var(--accent-bg)' : 'var(--surface-2)', color: t.type === 'perp' ? 'var(--accent)' : 'var(--text-3)', border: `1px solid ${t.type === 'perp' ? 'rgba(91,94,244,0.2)' : 'var(--border)'}` }}>
                    {t.type.toUpperCase()}
                  </span>
                  {t.isLiquidation && <span style={{ fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid rgba(220,38,38,0.2)' }}>LIQ</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)' }}>{t.quantity} @ {t.price}</span>
                  {hasPnl && <span style={{ fontSize: '11px', fontFamily: 'ui-monospace, Consolas, monospace', color: pnlNum >= 0 ? 'var(--green)' : 'var(--red)' }}>{pnlNum >= 0 ? '+' : ''}{t.pnl}</span>}
                </div>
              </div>
              <span style={{ fontSize: '10px', color: 'var(--text-3)', flexShrink: 0 }}>{timeAgo(t.executedAt)}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
