import { apiClient } from './client';
import type { Address, Order } from '../types';

export function createOrder(shippingAddress: Address, paymentMethod = 'cod') {
  return apiClient
    .post<Order>('/orders', { shippingAddress, paymentMethod })
    .then((res) => res.data);
}

export function fetchMyOrders() {
  return apiClient.get<Order[]>('/orders/me').then((res) => res.data);
}

export function fetchOrder(id: string) {
  return apiClient.get<Order>(`/orders/${id}`).then((res) => res.data);
}
