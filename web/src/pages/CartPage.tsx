import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCart, removeCartItem, updateCartItem } from '../api/cart';
import { formatPrice } from '../lib/format';

export function CartPage() {
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });

  function invalidateCart() {
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  }

  const updateQuantity = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      updateCartItem(productId, quantity),
    onSuccess: invalidateCart,
  });

  const removeItem = useMutation({
    mutationFn: (productId: string) => removeCartItem(productId),
    onSuccess: invalidateCart,
  });

  if (isLoading) return <p className="px-4 py-8 text-gray-500">Loading cart...</p>;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link to="/products" className="mt-4 inline-block text-gray-900 underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Your cart</h1>
      <ul className="divide-y divide-gray-200">
        {cart.items.map((item) => (
          <li key={item.product._id} className="flex items-center gap-4 py-4">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
              {item.product.images[0] && (
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex-1">
              <Link to={`/products/${item.product._id}`} className="text-sm font-medium text-gray-900 hover:underline">
                {item.product.name}
              </Link>
              <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={item.product.stock}
                  value={item.quantity}
                  onChange={(e) =>
                    updateQuantity.mutate({
                      productId: item.product._id,
                      quantity: Number(e.target.value),
                    })
                  }
                  className="w-16 rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
                <button
                  onClick={() => removeItem.mutate(item.product._id)}
                  className="text-sm text-gray-500 underline hover:text-gray-900"
                >
                  Remove
                </button>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-900">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
        <span className="text-lg font-semibold text-gray-900">Subtotal</span>
        <span className="text-lg font-semibold text-gray-900">{formatPrice(subtotal)}</span>
      </div>

      <Link
        to="/checkout"
        className="mt-6 block w-full rounded-md bg-gray-900 py-3 text-center text-sm font-medium text-white hover:bg-gray-700"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
