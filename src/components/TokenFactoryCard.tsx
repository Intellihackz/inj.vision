import { Card } from './Card'

interface Props { tokens: string[]; address: string }

export function TokenFactoryCard({ tokens, address }: Props) {
  return (
    <Card title="Created Tokens" count={tokens.length} empty="No TokenFactory tokens created from this address">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
        {tokens.map((denom) => {
          const parts = denom.split('/')
          const subDenom = parts[parts.length - 1] ?? denom
          return (
            <div key={denom} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '9px', padding: '10px 13px' }}>
              <p style={{ fontSize: '13px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--accent)', fontWeight: 600, margin: '0 0 3px' }}>{subDenom}</p>
              <p style={{ fontSize: '10px', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={denom}>
                factory/{address.slice(0, 8)}…/{subDenom}
              </p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
