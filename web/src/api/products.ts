import { apiClient } from './client';
import type { PaginatedProducts, Product } from '../types';

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  subClass?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
}

export function fetchProducts(query: ProductQuery = {}) {
  return apiClient
    .get<PaginatedProducts>('/products', { params: query })
    .then((res) => res.data);
}

export function fetchProduct(id: string) {
  return apiClient.get<Product>(`/products/${id}`).then((res) => res.data);
}
