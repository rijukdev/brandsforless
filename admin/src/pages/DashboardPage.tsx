import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, ShoppingCart, Users, Clock, type LucideIcon } from 'lucide-react';
import { fetchProducts } from '../api/products';
import { fetchOrders } from '../api/orders';
import { fetchUsers } from '../api/users';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../lib/format';
import { orderStatusVariant } from '../lib/orderStatus';

interface Stat {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  iconClass: string;
}

export function DashboardPage() {
  const { data: products } = useQuery({
    queryKey: ['products', { page: 1, limit: 1 }],
    queryFn: () => fetchProducts({ page: 1, limit: 1 }),
  });
  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders,
  });
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });

  const stats: Stat[] = [
    { label: 'Products', value: products?.total, icon: Package, iconClass: 'bg-blue-50 text-blue-600' },
    { label: 'Orders', value: orders?.length, icon: ShoppingCart, iconClass: 'bg-emerald-50 text-emerald-600' },
    { label: 'Customers', value: users?.length, icon: Users, iconClass: 'bg-violet-50 text-violet-600' },
    {
      label: 'Pending orders',
      value: orders?.filter((o) => o.status === 'pending').length,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-600',
    },
  ];

  const recentOrders = orders?.slice(0, 5);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader title="Dashboard" description="An overview of your store's activity." />

      <div className="grid shrink-0 grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${stat.iconClass}`}>
              <stat.icon size={20} />
            </div>
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stat.value ?? '—'}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex min-h-0 flex-1 flex-col">
        <div className="mb-3 flex shrink-0 items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Recent orders</h2>
          <Link to="/orders" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            View all
          </Link>
        </div>
        <Card className="min-h-0 flex-1 overflow-y-auto">
          {ordersLoading && <Spinner label="Loading orders..." />}
          {recentOrders && recentOrders.length === 0 && (
            <div className="p-2">
              <EmptyState icon={ShoppingCart} title="No orders yet" />
            </div>
          )}
          {recentOrders && recentOrders.length > 0 && (
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {typeof order.user === 'object' ? order.user.name : order.user}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={orderStatusVariant[order.status]}>{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatPrice(order.totalPrice)}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
