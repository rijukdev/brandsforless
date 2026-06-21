import type { BadgeVariant } from '../components/ui/Badge';
import type { OrderStatus } from '../types';

export const orderStatusVariant: Record<OrderStatus, BadgeVariant> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
};
