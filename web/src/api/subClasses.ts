import { apiClient } from './client';
import type { SubClass } from '../types';

export function fetchSubClasses() {
  return apiClient.get<SubClass[]>('/subclasses').then((res) => res.data);
}
