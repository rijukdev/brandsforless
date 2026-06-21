import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchOrder } from '../api/orders';
import { formatPrice } from '../lib/format';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id!),
    enabled: !!id,
  });

  if (isLoading) return <p className="px-4 py-8 text-gray-500">Loading order...</p>;
  if (isError || !order) return <p className="px-4 py-8 text-red-600">Order not found.</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-xl font-semibold text-gray-900">Order #{order._id.slice(-8)}</h1>
      <p className="mt-1 text-sm text-gray-500 capitalize">Status: {order.status}</p>

      <h2 className="mt-6 text-sm font-semibold text-gray-900">Items</h2>
      <ul className="mt-2 divide-y divide-gray-200 text-sm">
        {order.items.map((item) => (
          <li key={item.product} className="flex justify-between py-2">
            <span>
              {item.name} &times; {item.quantity}
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-1 border-t border-gray-200 pt-4 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Items</span>
          <span>{formatPrice(order.itemsPrice)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span>{formatPrice(order.shippingPrice)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Tax</span>
          <span>{formatPrice(order.taxPrice)}</span>
        </div>
        <div className="flex justify-between text-base font-semibold text-gray-900">
          <span>Total</span>
          <span>{formatPrice(order.totalPrice)}</span>
        </div>
      </div>

      <h2 className="mt-6 text-sm font-semibold text-gray-900">Shipping address</h2>
      <address className="mt-2 text-sm text-gray-600">
        {order.shippingAddress.fullName}
        <br />
        {order.shippingAddress.line1}
        {order.shippingAddress.line2 && <>, {order.shippingAddress.line2}</>}
        <br />
        {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
        {order.shippingAddress.postalCode}
        <br />
        {order.shippingAddress.country}
        <br />
        {order.shippingAddress.phone}
      </address>
    </div>
  );
}
