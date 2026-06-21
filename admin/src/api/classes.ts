import { apiClient } from './client';
import type { Class } from '../types';

export interface ClassInput {
  name: string;
  slug: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

export function fetchClasses() {
  return apiClient.get<Class[]>('/classes').then((res) => res.data);
}

export function fetchClass(id: string) {
  return apiClient.get<Class>(`/classes/${id}`).then((res) => res.data);
}

export function createClass(input: ClassInput) {
  return apiClient.post<Class>('/classes', input).then((res) => res.data);
}

export function updateClass(id: string, input: Partial<ClassInput>) {
  return apiClient.patch<Class>(`/classes/${id}`, input).then((res) => res.data);
}

export function deleteClass(id: string) {
  return apiClient.delete(`/classes/${id}`).then((res) => res.data);
}
