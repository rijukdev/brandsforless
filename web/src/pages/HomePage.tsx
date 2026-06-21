import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '../api/products';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['products', { page: 1, limit: 8 }],
    queryFn: () => fetchProducts({ page: 1, limit: 8 }),
  });

  return (
    <div>
      <section className="bg-gray-900 px-4 py-20 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">brandsforless</h1>
        <p className="mt-3 text-gray-300">Top brands at unbeatable prices.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-md bg-white px-6 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
        >
          Shop now
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">Featured products</h2>
        {isLoading && <p className="text-gray-500">Loading...</p>}
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {data?.items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
