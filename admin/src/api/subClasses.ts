import { apiClient } from './client';
import type { SubClass } from '../types';

export interface SubClassInput {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  classes?: string[];
  parent?: string;
  order?: number;
  isActive?: boolean;
}

export function fetchSubClasses() {
  return apiClient.get<SubClass[]>('/subclasses').then((res) => res.data);
}

export function fetchSubClass(id: string) {
  return apiClient.get<SubClass>(`/subclasses/${id}`).then((res) => res.data);
}

export function createSubClass(input: SubClassInput) {
  return apiClient.post<SubClass>('/subclasses', input).then((res) => res.data);
}

export function updateSubClass(id: string, input: Partial<SubClassInput>) {
  return apiClient.patch<SubClass>(`/subclasses/${id}`, input).then((res) => res.data);
}

export function deleteSubClass(id: string) {
  return apiClient.delete(`/subclasses/${id}`).then((res) => res.data);
}
