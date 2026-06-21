import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { fetchOrder, updateOrderStatus } from '../api/orders';
import { formatPrice } from '../lib/format';
import { orderStatusVariant } from '../lib/orderStatus';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Field';
import { Spinner } from '../components/ui/Spinner';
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

  if (isLoading) return <Spinner label="Loading order..." />;
  if (!order) return <p className="text-sm text-red-600">Order not found.</p>;

  const customer = typeof order.user === 'object' ? order.user : null;

  return (
    <div className="flex h-[calc(100vh-4rem)] max-w-4xl flex-col">
      <Link
        to="/orders"
        className="mb-4 inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={14} />
        Back to orders
      </Link>

      <div className="mb-6 flex shrink-0 flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Order #{order._id.slice(-8)}
          </h1>
          {customer && (
            <p className="mt-1 text-sm text-slate-500">
              {customer.name} &middot; {customer.email}
            </p>
          )}
        </div>
        <Badge variant={orderStatusVariant[order.status]}>{order.status}</Badge>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="grid grid-cols-1 gap-6 pb-1 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Items</h2>
            <ul className="divide-y divide-slate-100 text-sm">
              {order.items.map((item) => (
                <li key={item.product} className="flex justify-between py-2.5">
                  <span className="text-slate-700">
                    {item.name} <span className="text-slate-400">&times; {item.quantity}</span>
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Shipping address</h2>
            <address className="text-sm not-italic leading-relaxed text-slate-600">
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
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Status</h2>
            <Select
              value={order.status}
              onChange={(e) => statusMutation.mutate(e.target.value as OrderStatus)}
              className="capitalize"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Summary</h2>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items</span>
                <span>{formatPrice(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{formatPrice(order.shippingPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span>{formatPrice(order.taxPrice)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-base font-semibold text-slate-900">
                <span>Total</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
}
