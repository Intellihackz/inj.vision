import { Card } from './Card'
import { shortDenom, INJ_DENOM, USDT_DENOM } from '../lib/injective'

interface Props {
  injBalance: string
  injBalanceUsd: string
  allBalances: { denom: string; amount: string; displayAmount: string }[]
  injPrice: number
}

export function BalanceCard({ injBalance, injBalanceUsd, allBalances, injPrice }: Props) {
  const other = allBalances.filter(b => b.denom !== INJ_DENOM && b.denom !== USDT_DENOM)
  const usdt = allBalances.find(b => b.denom === USDT_DENOM)

  return (
    <Card title="Balances" count={allBalances.length}>
      {/* INJ hero */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid var(--border)' }}>
        <div>
          <p style={{ fontSize: '11px', color: 'var(--text-3)', margin: '0 0 3px' }}>INJ</p>
          <p style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text)', margin: 0, lineHeight: 1, letterSpacing: '-0.02em' }}>
            {injBalance}
          </p>
          {injBalanceUsd && (
            <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '3px', marginBottom: 0 }}>{injBalanceUsd}</p>
          )}
        </div>
        {injPrice > 0 && (
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '10px', color: 'var(--text-3)', margin: '0 0 2px' }}>INJ price</p>
            <p style={{ fontSize: '13px', color: 'var(--text-2)', fontFamily: 'ui-monospace, Consolas, monospace', margin: 0 }}>${injPrice.toFixed(2)}</p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
        {usdt && <BalRow label="USDT" value={usdt.displayAmount} />}
        {other.slice(0, 7).map(b => (
          <BalRow key={b.denom} label={shortDenom(b.denom)} value={b.displayAmount} title={b.denom} />
        ))}
        {other.length > 7 && (
          <p style={{ fontSize: '11px', color: 'var(--text-3)', margin: 0 }}>+{other.length - 7} more tokens</p>
        )}
      </div>
    </Card>
  )
}

function BalRow({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '55%' }} title={title}>
        {label}
      </span>
      <span style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-2)' }}>{value}</span>
    </div>
  )
}
