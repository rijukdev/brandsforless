import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchMyOrders } from '../api/orders';
import { formatPrice } from '../lib/format';

export function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', 'me'],
    queryFn: fetchMyOrders,
  });

  if (isLoading) return <p className="px-4 py-8 text-gray-500">Loading orders...</p>;

  if (!orders || orders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-gray-600">You haven't placed any orders yet.</p>
        <Link to="/products" className="mt-4 inline-block text-gray-900 underline">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Your orders</h1>
      <ul className="divide-y divide-gray-200">
        {orders.map((order) => (
          <li key={order._id} className="py-4">
            <Link to={`/orders/${order._id}`} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Order #{order._id.slice(-8)}</p>
                <p className="text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleDateString()} &middot;{' '}
                  <span className="capitalize">{order.status}</span>
                </p>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                {formatPrice(order.totalPrice)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
