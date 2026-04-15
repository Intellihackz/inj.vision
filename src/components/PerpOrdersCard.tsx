import { Card } from './Card'
import { OrdersTable } from './SpotOrdersCard'
import type { PerpOrder } from '../lib/injective'

interface Props { orders: PerpOrder[] }

export function PerpOrdersCard({ orders }: Props) {
  return (
    <Card title="Open Perp Orders" count={orders.length} empty="No open perpetual orders">
      <OrdersTable orders={orders} />
    </Card>
  )
}
