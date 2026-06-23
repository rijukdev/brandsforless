import { apiClient } from './client';
import type { Department } from '../types';

export interface DepartmentInput {
  name: string;
  slug: string;
  divisions?: string[];
  order?: number;
  isActive?: boolean;
}

export function fetchDepartments() {
  return apiClient.get<Department[]>('/departments').then((res) => res.data);
}

export function fetchDepartment(id: string) {
  return apiClient.get<Department>(`/departments/${id}`).then((res) => res.data);
}

export function createDepartment(input: DepartmentInput) {
  return apiClient.post<Department>('/departments', input).then((res) => res.data);
}

export function updateDepartment(id: string, input: Partial<DepartmentInput>) {
  return apiClient.patch<Department>(`/departments/${id}`, input).then((res) => res.data);
}

export function deleteDepartment(id: string) {
  return apiClient.delete(`/departments/${id}`).then((res) => res.data);
}
