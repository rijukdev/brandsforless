import { apiClient } from './client';
import type { Category } from '../types';

export interface CategoryInput {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent?: string;
  isActive?: boolean;
}

export function fetchCategories() {
  return apiClient.get<Category[]>('/categories').then((res) => res.data);
}

export function fetchCategory(id: string) {
  return apiClient.get<Category>(`/categories/${id}`).then((res) => res.data);
}

export function createCategory(input: CategoryInput) {
  return apiClient.post<Category>('/categories', input).then((res) => res.data);
}

export function updateCategory(id: string, input: Partial<CategoryInput>) {
  return apiClient.patch<Category>(`/categories/${id}`, input).then((res) => res.data);
}

export function deleteCategory(id: string) {
  return apiClient.delete(`/categories/${id}`).then((res) => res.data);
}
