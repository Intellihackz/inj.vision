import { Card } from './Card'
import type { WalletData } from '../lib/injective'

interface Props { staking: WalletData['staking'] }

function shortVal(addr: string) { return addr.slice(0, 14) + '…' + addr.slice(-6) }

export function StakingCard({ staking }: Props) {
  const hasDel = staking.delegations.length > 0
  const hasUnbond = staking.unbonding.length > 0
  const hasRewards = Number(staking.pendingRewards.replace(/,/g, '')) > 0

  if (!hasDel && !hasUnbond) {
    return (
      <Card title="Staking">
        <p style={{ fontSize: '13px', color: 'var(--text-3)', fontStyle: 'italic', margin: 0 }}>No active delegations</p>
      </Card>
    )
  }

  return (
    <Card title="Staking">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid var(--border)' }}>
        <Stat label="Staked" value={staking.totalStaked} unit="INJ" sub={staking.totalStakedUsd} />
        <Stat label="Rewards" value={hasRewards ? staking.pendingRewards : '—'} unit={hasRewards ? 'INJ' : ''} />
        <Stat label="Unbonding" value={hasUnbond ? String(staking.unbonding.length) : '—'} unit={hasUnbond ? 'entries' : ''} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {staking.delegations.map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '8px', padding: '7px 11px' }}>
            <span style={{ fontSize: '11px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)' }} title={d.validatorAddress}>{shortVal(d.validatorAddress)}</span>
            <span style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-2)', marginLeft: '8px', whiteSpace: 'nowrap' }}>
              {d.amount} <span style={{ color: 'var(--text-3)' }}>INJ</span>
            </span>
          </div>
        ))}
      </div>

      {hasUnbond && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: '10px', letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-3)', margin: '0 0 7px' }}>Unbonding</p>
          {staking.unbonding.slice(0, 4).map((u, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)' }}>{shortVal(u.validatorAddress)}</span>
              <div style={{ textAlign: 'right', marginLeft: '8px' }}>
                <span style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--orange)' }}>{u.amount} INJ</span>
                {u.completionTime && <p style={{ fontSize: '10px', color: 'var(--text-3)', margin: 0 }}>{u.completionTime}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

function Stat({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: string }) {
  return (
    <div>
      <p style={{ fontSize: '10px', color: 'var(--text-3)', margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ fontSize: '12px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text)', margin: 0, lineHeight: 1.3 }}>
        {value}{unit ? <span style={{ color: 'var(--text-3)', marginLeft: '2px', fontSize: '10px' }}>{unit}</span> : null}
      </p>
      {sub && <p style={{ fontSize: '10px', color: 'var(--text-3)', margin: '2px 0 0' }}>{sub}</p>}
    </div>
  )
}
