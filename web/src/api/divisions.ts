import { apiClient } from './client';
import type { Division } from '../types';

export function fetchDivisions() {
  return apiClient.get<Division[]>('/divisions').then((res) => res.data);
}
