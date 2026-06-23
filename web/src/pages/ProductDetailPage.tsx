import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProduct } from '../api/products';
import { addCartItem } from '../api/cart';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../lib/format';
import { getErrorMessage } from '../lib/errors';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: !!id,
  });

  const addToCart = useMutation({
    mutationFn: () => addCartItem(id!, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setMessage('Added to cart');
    },
    onError: (err) => setMessage(getErrorMessage(err)),
  });

  function handleAddToCart() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    setMessage('');
    addToCart.mutate();
  }

  if (isLoading) return <p className="px-4 py-8 text-gray-500">Loading...</p>;
  if (isError || !product)
    return <p className="px-4 py-8 text-red-600">Product not found.</p>;

  const displayPrice = product.discountPrice ?? product.price;
  const divisionName =
    product.division && typeof product.division === 'object' ? product.division.name : null;
  const brandName = typeof product.brand === 'object' ? product.brand?.name : product.brand;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-md bg-gray-100">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              No image
            </div>
          )}
        </div>

        <div>
          {brandName && (
            <p className="text-sm font-semibold text-gray-900">{brandName}</p>
          )}
          <h1 className="text-xl font-medium text-gray-900">{product.name}</h1>
          {divisionName && <p className="mt-1 text-sm text-gray-500">{divisionName}</p>}

          <div className="mt-4 flex items-center gap-2">
            <span className="text-2xl font-semibold text-gray-900">
              {formatPrice(displayPrice)}
            </span>
            {product.discountPrice != null && product.discountPrice < product.price && (
              <span className="text-gray-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {product.description && (
            <p className="mt-4 text-sm text-gray-600">{product.description}</p>
          )}

          <p className="mt-4 text-sm text-gray-500">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-20 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
            />
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addToCart.isPending}
              className="rounded-md bg-gray-900 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            >
              {addToCart.isPending ? 'Adding...' : 'Add to cart'}
            </button>
          </div>
          {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}

          {product.specifications.length > 0 && (
            <div className="mt-10">
              <h2 className="border-b-2 border-yellow-400 pb-1 text-lg font-semibold text-gray-900">
                Product Details
              </h2>
              {product.styleCode && (
                <p className="mt-2 text-sm text-gray-500">
                  Style Code: {product.styleCode}
                </p>
              )}
              <dl className="mt-3 divide-y divide-gray-100">
                {product.specifications.map((spec, i) => (
                  <div
                    key={spec.label}
                    className={`grid grid-cols-2 gap-4 px-2 py-3 text-sm ${
                      i % 2 === 0 ? 'bg-gray-50' : ''
                    }`}
                  >
                    <dt className="text-gray-500">{spec.label}</dt>
                    <dd className="text-gray-700">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
