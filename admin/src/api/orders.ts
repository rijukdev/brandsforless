import { apiClient } from './client';
import type { Order, OrderStatus } from '../types';

export function fetchOrders() {
  return apiClient.get<Order[]>('/orders').then((res) => res.data);
}

export function fetchOrder(id: string) {
  return apiClient.get<Order>(`/orders/${id}`).then((res) => res.data);
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  return apiClient
    .patch<Order>(`/orders/${id}/status`, { status })
    .then((res) => res.data);
}
