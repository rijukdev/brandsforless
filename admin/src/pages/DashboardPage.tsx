import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '../api/products';
import { fetchOrders } from '../api/orders';
import { fetchUsers } from '../api/users';

export function DashboardPage() {
  const { data: products } = useQuery({
    queryKey: ['products', { page: 1, limit: 1 }],
    queryFn: () => fetchProducts({ page: 1, limit: 1 }),
  });
  const { data: orders } = useQuery({ queryKey: ['orders'], queryFn: fetchOrders });
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });

  const stats = [
    { label: 'Products', value: products?.total },
    { label: 'Orders', value: orders?.length },
    { label: 'Customers', value: users?.length },
    {
      label: 'Pending orders',
      value: orders?.filter((o) => o.status === 'pending').length,
    },
  ];

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {stat.value ?? '—'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
