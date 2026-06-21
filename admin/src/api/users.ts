import { apiClient } from './client';
import type { User } from '../types';

export function fetchUsers() {
  return apiClient.get<User[]>('/users').then((res) => res.data);
}

export function fetchUser(id: string) {
  return apiClient.get<User>(`/users/${id}`).then((res) => res.data);
}
