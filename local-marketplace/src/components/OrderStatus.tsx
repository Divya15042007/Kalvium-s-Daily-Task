import { orderActionLabel } from '../marketplace'
import type { OrderStatus as OrderStatusValue } from '../types'

interface OrderStatusProps {
  status: OrderStatusValue | null
  onAdvance: () => void
}

const statusLabels: Record<OrderStatusValue, string> = {
  pending: 'Pending',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
}

export function OrderStatus({ status, onAdvance }: OrderStatusProps) {
  const isComplete = status === 'delivered'

  return (
    <div className="order-row">
      <div className="order-label">
        <span>Order</span>
        {status ? (
          <span className={`order-status status-${status}`}>
            <span className="status-dot" aria-hidden="true" />
            {statusLabels[status]}
          </span>
        ) : (
          <span className="order-status">No order</span>
        )}
      </div>
      <button
        className="advance-order"
        type="button"
        onClick={onAdvance}
        disabled={isComplete}
        aria-label={`${orderActionLabel(status)} for listing`}
      >
        {orderActionLabel(status)}
      </button>
    </div>
  )
}
