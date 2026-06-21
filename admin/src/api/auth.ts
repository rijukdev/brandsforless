import { apiClient } from './client';
import type { User } from '../types';

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export function login(email: string, password: string) {
  return apiClient
    .post<AuthResponse>('/auth/login', { email, password })
    .then((res) => res.data);
}
