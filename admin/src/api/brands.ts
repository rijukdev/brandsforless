import { apiClient } from './client';
import type { Brand } from '../types';

export interface BrandInput {
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  isFeatured?: boolean;
  isActive?: boolean;
}

export function fetchBrands() {
  return apiClient.get<Brand[]>('/brands').then((res) => res.data);
}

export function fetchBrand(id: string) {
  return apiClient.get<Brand>(`/brands/${id}`).then((res) => res.data);
}

export function createBrand(input: BrandInput) {
  return apiClient.post<Brand>('/brands', input).then((res) => res.data);
}

export function updateBrand(id: string, input: Partial<BrandInput>) {
  return apiClient.patch<Brand>(`/brands/${id}`, input).then((res) => res.data);
}

export function deleteBrand(id: string) {
  return apiClient.delete(`/brands/${id}`).then((res) => res.data);
}
