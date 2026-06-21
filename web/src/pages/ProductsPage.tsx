import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '../api/products';
import { fetchSubClasses } from '../api/subClasses';
import { ProductCard } from '../components/ProductCard';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [subClass, setSubClass] = useState('');
  const [page, setPage] = useState(1);

  const { data: subClasses } = useQuery({
    queryKey: ['subclasses'],
    queryFn: fetchSubClasses,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { search, subClass, page }],
    queryFn: () =>
      fetchProducts({
        search: search || undefined,
        subClass: subClass || undefined,
        page,
        limit: 12,
      }),
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        />
        <select
          value={subClass}
          onChange={(e) => {
            setSubClass(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        >
          <option value="">All sub classes</option>
          {subClasses?.map((sc) => (
            <option key={sc._id} value={sc._id}>
              {sc.name}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="text-gray-500">Loading products...</p>}
      {isError && <p className="text-red-600">Failed to load products.</p>}

      {data && data.items.length === 0 && (
        <p className="text-gray-500">No products found.</p>
      )}

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {data?.items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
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
