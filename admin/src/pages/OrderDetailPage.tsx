import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchOrder, updateOrderStatus } from '../api/orders';
import { formatPrice } from '../lib/format';
import type { OrderStatus } from '../types';

const statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id!),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  if (isLoading) return <p className="text-gray-500">Loading order...</p>;
  if (!order) return <p className="text-red-600">Order not found.</p>;

  const customer = typeof order.user === 'object' ? order.user : null;

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold text-gray-900">Order #{order._id.slice(-8)}</h1>
      {customer && (
        <p className="mt-1 text-sm text-gray-500">
          {customer.name} &middot; {customer.email}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Status</label>
        <select
          value={order.status}
          onChange={(e) => statusMutation.mutate(e.target.value as OrderStatus)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm capitalize"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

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
