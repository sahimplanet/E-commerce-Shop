export type AuthProviderType = 'google' | 'meta' | 'email';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarEmoji: string;
  provider: AuthProviderType;
}

export interface Product {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  price: number;
  description: string;
  variants: string[];
  stock: number;
  emoji: string;
  imageUrl?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  title: string;
  category: string;
  price: number;
  variant: string;
  quantity: number;
  emoji: string;
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  userId?: string;
  senderRole: 'buyer' | 'seller';
  senderName: string;
  senderEmoji: string;
  productId?: string;
  productTitle?: string;
  text: string;
  createdAt: string;
}

export interface ShippingInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export type PaymentMethod = 'card' | 'cod';

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shipping: ShippingInfo;
  paymentMethod: PaymentMethod;
  status: 'Confirmed';
  createdAt: string;
}

export type RoutePath =
  | { page: 'home' }
  | { page: 'shop' }
  | { page: 'collections' }
  | { page: 'product'; productId: string }
  | { page: 'studio' }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'signin' }
  | { page: 'account' };

export const EMOJI_AVATARS = [
  '🛍️',
  '🦊',
  '🌿',
  '🧭',
  '🎨',
  '☕',
  '🦉',
  '🐚',
  '🪴',
  '🧸',
  '⚡',
  '🌙',
] as const;

export const PRODUCT_EMOJIS = [
  '🏺',
  '🕯️',
  '🪑',
  '🧥',
  '👜',
  '⌚',
  '🎧',
  '🍵',
  '📓',
  '🕶️',
  '🧴',
  '👟',
] as const;
