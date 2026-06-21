import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCart } from '../api/cart';
import { createOrder } from '../api/orders';
import { formatPrice } from '../lib/format';
import { getErrorMessage } from '../lib/errors';
import type { Address } from '../types';

const emptyAddress: Address = {
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  phone: '',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [error, setError] = useState('');

  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: fetchCart });

  const placeOrder = useMutation({
    mutationFn: () => createOrder(address),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      navigate(`/orders/${order._id}`);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleChange(field: keyof Address) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setAddress((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    placeOrder.mutate();
  }

  const subtotal = cart?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Checkout</h1>
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">Shipping address</h2>
          <input required placeholder="Full name" value={address.fullName} onChange={handleChange('fullName')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <input required placeholder="Address line 1" value={address.line1} onChange={handleChange('line1')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <input placeholder="Address line 2 (optional)" value={address.line2} onChange={handleChange('line2')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <div className="flex gap-3">
            <input required placeholder="City" value={address.city} onChange={handleChange('city')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
            <input required placeholder="State" value={address.state} onChange={handleChange('state')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-3">
            <input required placeholder="Postal code" value={address.postalCode} onChange={handleChange('postalCode')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
            <input required placeholder="Country" value={address.country} onChange={handleChange('country')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <input required placeholder="Phone" value={address.phone} onChange={handleChange('phone')} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={!cart?.items.length || placeOrder.isPending}
            className="w-full rounded-md bg-gray-900 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {placeOrder.isPending ? 'Placing order...' : 'Place order (Cash on delivery)'}
          </button>
        </form>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-gray-900">Order summary</h2>
          <ul className="divide-y divide-gray-200 text-sm">
            {cart?.items.map((item) => (
              <li key={item.product._id} className="flex justify-between py-2">
                <span>
                  {item.product.name} &times; {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 text-base font-semibold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
