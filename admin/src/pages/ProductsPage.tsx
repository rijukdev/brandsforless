import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Package } from 'lucide-react';
import { deleteProduct, fetchProducts } from '../api/products';
import { formatPrice } from '../lib/format';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonStyles';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Field';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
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
  tdPrimaryClass,
} from '../components/ui/table';
import type { Product } from '../types';

export function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, page }],
    queryFn: () => fetchProducts({ search: search || undefined, page, limit: 20 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <PageHeader
        title="Products"
        action={
          <Link to="/products/new" className={buttonClasses('primary')}>
            <Plus size={16} />
            New product
          </Link>
        }
      />

      <div className="relative mb-4 w-full max-w-sm shrink-0">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      {isLoading && <Spinner label="Loading products..." />}
      {!isLoading && data?.items.length === 0 && (
        <EmptyState icon={Package} title="No products found" description="Try a different search, or create a new product." />
      )}

      {data && data.items.length > 0 && (
        <div className={`min-h-0 flex-1 ${tableScrollWrapperClass}`}>
          <table className={tableClass}>
            <thead className={theadStickyClass}>
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Brand</th>
                <th className={thClass}>SKU</th>
                <th className={thClass}>Price</th>
                <th className={thClass}>Stock</th>
                <th className={thClass}>Active</th>
                <th className={thClass}></th>
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {data.items.map((product) => (
                <tr key={product._id} className={trClass}>
                  <td className={tdPrimaryClass}>{product.name}</td>
                  <td className={tdClass}>
                    {typeof product.brand === 'object' && product.brand ? product.brand.name : '—'}
                  </td>
                  <td className={tdClass}>{product.sku}</td>
                  <td className={tdClass}>{formatPrice(product.price)}</td>
                  <td className={tdClass}>{product.stock}</td>
                  <td className={tdClass}>
                    <Badge variant={product.isActive ? 'success' : 'neutral'}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/products/${product._id}/edit`}
                      className={`${buttonClasses('ghost', 'sm')} mr-1`}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      onClick={() => setPendingDelete(product)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex shrink-0 gap-2">
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                p === page ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title={`Delete product "${pendingDelete?.name}"?`}
        description="This cannot be undone."
        isLoading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete._id)}
      />
    </div>
  );
}
