import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart } from 'lucide-react';
import { fetchOrders } from '../api/orders';
import { formatPrice } from '../lib/format';
import { orderStatusVariant } from '../lib/orderStatus';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import {
  tableScrollWrapperClass,
  tableClass,
  theadStickyClass,
  thClass,
  tbodyClass,
  trClass,
  tdClass,
} from '../components/ui/table';

export function OrdersPage() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['orders'], queryFn: fetchOrders });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title="Orders" />

      {isLoading && <Spinner label="Loading orders..." />}
      {!isLoading && orders?.length === 0 && (
        <EmptyState icon={ShoppingCart} title="No orders yet" />
      )}

      {orders && orders.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Order</th>
                <th className={thClass}>Customer</th>
                <th className={thClass}>Date</th>
                <th className={thClass}>Total</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {orders.map((order) => (
                <tr key={order._id} className={trClass}>
                  <td className="px-4 py-3">
                    <Link
                      to={`/orders/${order._id}`}
                      className="font-medium text-slate-900 hover:text-slate-600"
                    >
                      #{order._id.slice(-8)}
                    </Link>
                  </td>
                  <td className={tdClass}>
                    {typeof order.user === 'object' ? order.user.name : order.user}
                  </td>
                  <td className={tdClass}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className={tdClass}>{formatPrice(order.totalPrice)}</td>
                  <td className={tdClass}>
                    <Badge variant={orderStatusVariant[order.status]}>{order.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
