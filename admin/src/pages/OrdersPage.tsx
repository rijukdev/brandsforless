import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchOrders } from '../api/orders';
import { formatPrice } from '../lib/format';

export function OrdersPage() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['orders'], queryFn: fetchOrders });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Orders</h1>

      {isLoading && <p className="text-gray-500">Loading orders...</p>}

      <table className="w-full border-collapse overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-2">Order</th>
            <th className="px-4 py-2">Customer</th>
            <th className="px-4 py-2">Date</th>
            <th className="px-4 py-2">Total</th>
            <th className="px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders?.map((order) => (
            <tr key={order._id}>
              <td className="px-4 py-2">
                <Link
                  to={`/orders/${order._id}`}
                  className="text-gray-900 underline hover:text-gray-700"
                >
                  #{order._id.slice(-8)}
                </Link>
              </td>
              <td className="px-4 py-2 text-gray-500">
                {typeof order.user === 'object' ? order.user.name : order.user}
              </td>
              <td className="px-4 py-2 text-gray-500">
                {new Date(order.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-2 text-gray-500">{formatPrice(order.totalPrice)}</td>
              <td className="px-4 py-2 capitalize text-gray-500">{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
