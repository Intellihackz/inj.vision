import { Card } from './Card'
import type { SpotOrder } from '../lib/injective'

interface Props { orders: SpotOrder[] }

export function SpotOrdersCard({ orders }: Props) {
  return (
    <Card title="Open Spot Orders" count={orders.length} empty="No open spot orders">
      <OrdersTable orders={orders} />
    </Card>
  )
}

export function OrdersTable({ orders }: { orders: { ticker: string; side: string; price: string; quantity: string; filledQuantity: string; orderType: string }[] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr>
            {['Market', 'Type', 'Side', 'Price', 'Qty', 'Filled'].map((h, i) => (
              <th key={h} style={{ textAlign: i >= 3 ? 'right' : 'left', paddingBottom: '8px', paddingRight: i < 5 ? '12px' : 0, fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-3)', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => {
            const isBuy = o.side === 'buy'
            return (
              <tr key={i}>
                <td style={{ padding: '9px 12px 9px 0', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text)', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderBottom: '1px solid var(--border)' }}>{o.ticker}</td>
                <td style={{ padding: '9px 12px 9px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: '5px' }}>{o.orderType.replace(/_/g, ' ')}</span>
                </td>
                <td style={{ padding: '9px 12px 9px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: isBuy ? 'var(--green-bg)' : 'var(--red-bg)', color: isBuy ? 'var(--green)' : 'var(--red)', letterSpacing: '0.05em' }}>
                    {o.side.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '9px 12px 9px 0', textAlign: 'right', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>{o.price}</td>
                <td style={{ padding: '9px 12px 9px 0', textAlign: 'right', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>{o.quantity}</td>
                <td style={{ padding: '9px 0', textAlign: 'right', fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>{o.filledQuantity}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
