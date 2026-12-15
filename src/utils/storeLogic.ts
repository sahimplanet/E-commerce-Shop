import type { CartItem, Product, ShippingInfo } from '../types';

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_COST = 12;

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  amountToFreeShipping: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateCartTotals(items: CartItem[]): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * Math.max(0, item.quantity), 0),
  );
  if (itemCount === 0 || subtotal <= 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      shippingCost: 0,
      total: 0,
      amountToFreeShipping: FREE_SHIPPING_THRESHOLD,
    };
  }
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const total = roundCurrency(subtotal + shippingCost);
  const amountToFreeShipping = roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal));
  return {
    itemCount,
    subtotal,
    shippingCost,
    total,
    amountToFreeShipping,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export interface ProductFilterOptions {
  query: string;
  category: string;
  sortBy: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions,
): Product[] {
  const q = options.query.trim().toLowerCase();
  const cat = options.category.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      !cat || cat === 'all' || product.category.toLowerCase() === cat;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      product.title.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q)
    );
  });

  const sorted = [...filtered];
  if (options.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (options.sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else {
    sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return sorted;
}

export function extractCategories(products: Product[]): string[] {
  const seen = new Set<string>();
  for (const product of products) {
    const trimmed = product.category.trim();
    if (trimmed) seen.add(trimmed);
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

export interface ProductInput {
  title: string;
  category: string;
  price: number;
  stock: number;
  description: string;
}

export function validateProductInput(input: ProductInput): string | null {
  if (!input.title.trim() || input.title.trim().length < 2) {
    return 'Product title must be at least 2 characters.';
  }
  if (input.title.trim().length > 120) {
    return 'Product title must be 120 characters or fewer.';
  }
  if (!input.category.trim()) {
    return 'Please provide a product category.';
  }
  if (input.category.trim().length > 60) {
    return 'Category must be 60 characters or fewer.';
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    return 'Price must be greater than $0.00.';
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    return 'Stock must be a whole number of 0 or more.';
  }
  if (!input.description.trim() || input.description.trim().length < 6) {
    return 'Description must be at least 6 characters.';
  }
  if (input.description.trim().length > 1200) {
    return 'Description must be 1200 characters or fewer.';
  }
  return null;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateAuthForm(
  mode: 'signin' | 'signup',
  fields: { name: string; email: string; password: string },
): string | null {
  if (mode === 'signup' && fields.name.trim().length < 2) {
    return 'Please enter your full name (at least 2 characters).';
  }
  if (!validateEmail(fields.email)) {
    return 'Please enter a valid email address.';
  }
  if (fields.password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return null;
}

export function validateShippingInput(info: ShippingInfo): string | null {
  if (info.fullName.trim().length < 2) return 'Full name is required.';
  if (!validateEmail(info.email)) return 'A valid contact email is required.';
  if (info.phone.trim().length < 6) return 'Please enter a valid phone number.';
  if (info.address.trim().length < 4) return 'Street address is required.';
  if (info.city.trim().length < 2) return 'City is required.';
  if (info.postalCode.trim().length < 3) return 'Postal code is required.';
  return null;
}
