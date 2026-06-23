export type Role = 'customer' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Division {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  classes: (Class | string)[];
  order: number;
  isActive: boolean;
}

export interface Class {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  order: number;
  isActive: boolean;
}

export interface Department {
  _id: string;
  name: string;
  slug: string;
  divisions: (Division | string)[];
  order: number;
  isActive: boolean;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductVariant {
  size: string;
  sku: string;
  stock: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  discountPrice?: number;
  sku: string;
  styleCode?: string;
  colorFamily?: string;
  dimension?: string;
  division: Division | string;
  department?: Department | string | null;
  brand?: Brand | string;
  images: string[];
  stock: number;
  variants: ProductVariant[];
  isActive: boolean;
  specifications: ProductSpecification[];
  ratingsAverage: number;
  numReviews: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Address {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface OrderItem {
  product: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Order {
  _id: string;
  user: { _id: string; name: string; email: string } | string;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: string;
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  status: OrderStatus;
  createdAt: string;
}
