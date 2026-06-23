import { apiClient } from './client';
import type { Division } from '../types';

export interface DivisionInput {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  classes?: string[];
  order?: number;
  isActive?: boolean;
}

export function fetchDivisions() {
  return apiClient.get<Division[]>('/divisions').then((res) => res.data);
}

export function fetchDivision(id: string) {
  return apiClient.get<Division>(`/divisions/${id}`).then((res) => res.data);
}

export function createDivision(input: DivisionInput) {
  return apiClient.post<Division>('/divisions', input).then((res) => res.data);
}

export function updateDivision(id: string, input: Partial<DivisionInput>) {
  return apiClient.patch<Division>(`/divisions/${id}`, input).then((res) => res.data);
}

export function deleteDivision(id: string) {
  return apiClient.delete(`/divisions/${id}`).then((res) => res.data);
}
