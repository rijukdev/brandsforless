import { apiClient } from './client';
import type { Cart } from '../types';

export function fetchCart() {
  return apiClient.get<Cart>('/cart').then((res) => res.data);
}

export function addCartItem(productId: string, quantity: number) {
  return apiClient
    .post<Cart>('/cart/items', { productId, quantity })
    .then((res) => res.data);
}

export function updateCartItem(productId: string, quantity: number) {
  return apiClient
    .patch<Cart>(`/cart/items/${productId}`, { quantity })
    .then((res) => res.data);
}

export function removeCartItem(productId: string) {
  return apiClient.delete<Cart>(`/cart/items/${productId}`).then((res) => res.data);
}

export function clearCart() {
  return apiClient.delete<Cart>('/cart').then((res) => res.data);
}
