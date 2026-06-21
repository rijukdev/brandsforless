import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteProduct, fetchProducts } from '../api/products';
import { formatPrice } from '../lib/format';

export function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, page }],
    queryFn: () => fetchProducts({ search: search || undefined, page, limit: 20 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Products</h1>
        <Link
          to="/products/new"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          New product
        </Link>
      </div>

      <input
        type="search"
        placeholder="Search products..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="mb-4 w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm"
      />

      {isLoading && <p className="text-gray-500">Loading products...</p>}

      <table className="w-full border-collapse overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">SKU</th>
            <th className="px-4 py-2">Price</th>
            <th className="px-4 py-2">Stock</th>
            <th className="px-4 py-2">Active</th>
            <th className="px-4 py-2"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data?.items.map((product) => (
            <tr key={product._id}>
              <td className="px-4 py-2 text-gray-900">{product.name}</td>
              <td className="px-4 py-2 text-gray-500">{product.sku}</td>
              <td className="px-4 py-2 text-gray-500">{formatPrice(product.price)}</td>
              <td className="px-4 py-2 text-gray-500">{product.stock}</td>
              <td className="px-4 py-2 text-gray-500">{product.isActive ? 'Yes' : 'No'}</td>
              <td className="px-4 py-2 text-right">
                <Link
                  to={`/products/${product._id}/edit`}
                  className="mr-3 text-gray-600 underline hover:text-gray-900"
                >
                  Edit
                </Link>
                <button
                  onClick={() => {
                    if (confirm(`Delete product "${product.name}"?`)) {
                      deleteMutation.mutate(product._id);
                    }
                  }}
                  className="text-red-600 underline hover:text-red-800"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex gap-2">
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`rounded-md px-3 py-1 text-sm ${
                p === page ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
