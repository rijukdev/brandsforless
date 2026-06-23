import { apiClient } from './client';
import type {
  PaginatedProducts,
  Product,
  ProductSpecification,
  ProductVariant,
} from '../types';

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  division?: string;
  brand?: string;
}

export interface ProductInput {
  name: string;
  slug: string;
  description?: string;
  price: number;
  discountPrice?: number;
  sku: string;
  styleCode?: string;
  colorFamily?: string;
  dimension?: string;
  division: string;
  department?: string;
  brand?: string;
  images?: string[];
  stock: number;
  variants?: ProductVariant[];
  isActive?: boolean;
  specifications?: ProductSpecification[];
}

export function fetchProducts(query: ProductQuery = {}) {
  return apiClient
    .get<PaginatedProducts>('/products', { params: query })
    .then((res) => res.data);
}

export function fetchProduct(id: string) {
  return apiClient.get<Product>(`/products/${id}`).then((res) => res.data);
}

export function createProduct(input: ProductInput) {
  return apiClient.post<Product>('/products', input).then((res) => res.data);
}

export function updateProduct(id: string, input: Partial<ProductInput>) {
  return apiClient.patch<Product>(`/products/${id}`, input).then((res) => res.data);
}

export function deleteProduct(id: string) {
  return apiClient.delete(`/products/${id}`).then((res) => res.data);
}
