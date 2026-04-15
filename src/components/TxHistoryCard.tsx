import { Card } from './Card'
import type { RecentTx } from '../lib/injective'

interface Props { txs: RecentTx[] }

function timeAgo(ts: string): string {
  try {
    const ms = Date.now() - new Date(ts).getTime()
    const s = Math.floor(ms / 1000)
    if (s < 60) return `${s}s ago`
    const m = Math.floor(s / 60)
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`
  } catch { return '' }
}

export function TxHistoryCard({ txs }: Props) {
  return (
    <Card title="Recent Transactions" count={txs.length} empty="No recent transactions">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {txs.map((tx) => (
          <a
            key={tx.txHash}
            href={`https://explorer.injective.network/transaction/${tx.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '9px', padding: '9px 12px', textDecoration: 'none', transition: 'border-color 0.12s' }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)')}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--border)')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-2)' }}>
                {tx.txHash.slice(0, 10)}…{tx.txHash.slice(-6)}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>{timeAgo(tx.blockTimestamp)}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {tx.summary.slice(0, 3).map((s, i) => (
                <span key={i} style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '5px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>{s}</span>
              ))}
              {tx.summary.length > 3 && (
                <span style={{ fontSize: '10px', color: 'var(--text-3)', padding: '2px 0' }}>+{tx.summary.length - 3}</span>
              )}
            </div>
          </a>
        ))}
      </div>
    </Card>
  )
}
