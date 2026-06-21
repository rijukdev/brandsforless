import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { formatPrice } from '../lib/format';

export function ProductCard({ product }: { product: Product }) {
  const displayPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const brandName = typeof product.brand === 'object' ? product.brand?.name : product.brand;

  return (
    <Link to={`/products/${product._id}`} className="group block">
      <div className="aspect-square overflow-hidden rounded-md bg-gray-100">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            No image
          </div>
        )}
      </div>
      <div className="mt-2">
        {brandName && (
          <p className="text-sm font-semibold text-gray-900">{brandName}</p>
        )}
        <p className="truncate text-sm text-gray-600">{product.name}</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">
            {formatPrice(displayPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
