import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';
import type {
  CartItem,
  ChatMessage,
  Order,
  PaymentMethod,
  Product,
  ShippingInfo,
  User,
} from '../types';
import { calculateCartTotals } from '../utils/storeLogic';

function formatTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function generateId(prefix: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${raw}`;
}

export async function syncUserProfile(
  user: User,
  preferredEmoji?: string,
): Promise<User> {
  const path = `users/${user.id}`;
  const ref = doc(db, 'users', user.id);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const existingEmoji =
        typeof data.avatarEmoji === 'string' && data.avatarEmoji
          ? data.avatarEmoji
          : user.avatarEmoji;
      return {
        id: user.id,
        name: typeof data.name === 'string' && data.name ? data.name : user.name,
        email: typeof data.email === 'string' ? data.email : user.email,
        avatarEmoji: preferredEmoji || existingEmoji,
        provider: user.provider,
      };
    }

    const avatarEmoji = preferredEmoji || user.avatarEmoji;
    await setDoc(ref, {
      uid: user.id,
      name: user.name.slice(0, 80),
      email: (user.email || 'shopper@example.com').slice(0, 160),
      avatarEmoji: avatarEmoji.slice(0, 8),
      provider: user.provider,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...user, avatarEmoji };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAvatarOrName(
  uid: string,
  updates: { avatarEmoji?: string; name?: string },
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.avatarEmoji) payload.avatarEmoji = updates.avatarEmoji.slice(0, 8);
    if (updates.name && updates.name.trim()) {
      payload.name = updates.name.trim().slice(0, 80);
    }
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || ''),
        title: String(data.title || ''),
        category: String(data.category || ''),
        price: Number(data.price || 0),
        description: String(data.description || ''),
        variants: Array.isArray(data.variants)
          ? data.variants.map(String)
          : ['Standard'],
        stock: Number(data.stock || 0),
        emoji: String(data.emoji || '🏺'),
        imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProductInFirestore(input: {
  ownerId: string;
  title: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  variants: string[];
  emoji: string;
  imageUrl?: string;
}): Promise<Product> {
  const id = generateId('prd');
  const path = `products/${id}`;
  const variants =
    input.variants.length > 0 ? input.variants.slice(0, 8) : ['Standard'];
  const docPayload: Record<string, unknown> = {
    id,
    ownerId: input.ownerId,
    title: input.title.trim().slice(0, 120),
    category: input.category.trim().slice(0, 60),
    price: Math.round(input.price * 100) / 100,
    description: input.description.trim().slice(0, 1200),
    variants,
    stock: Math.max(0, Math.floor(input.stock)),
    emoji: input.emoji.slice(0, 8),
    createdAt: serverTimestamp(),
  };
  if (input.imageUrl && input.imageUrl.length <= 800_000) {
    docPayload.imageUrl = input.imageUrl;
  }

  try {
    await setDoc(doc(db, 'products', id), docPayload);
    return {
      id,
      ownerId: input.ownerId,
      title: String(docPayload.title),
      category: String(docPayload.category),
      price: Number(docPayload.price),
      description: String(docPayload.description),
      variants,
      stock: Number(docPayload.stock),
      emoji: String(docPayload.emoji),
      imageUrl: typeof docPayload.imageUrl === 'string' ? docPayload.imageUrl : undefined,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listUserChatMessages(userId: string): Promise<ChatMessage[]> {
  const path = 'chatMessages';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'asc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        senderRole: data.senderRole === 'seller' ? 'seller' : 'buyer',
        senderName: String(data.senderName || 'Shopper'),
        senderEmoji: String(data.senderEmoji || '🛍️'),
        productId: typeof data.productId === 'string' ? data.productId : undefined,
        productTitle:
          typeof data.productTitle === 'string' ? data.productTitle : undefined,
        text: String(data.text || ''),
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendChatMessageInFirestore(input: {
  userId: string;
  senderRole: 'buyer' | 'seller';
  senderName: string;
  senderEmoji: string;
  productId?: string;
  productTitle?: string;
  text: string;
}): Promise<ChatMessage> {
  const id = generateId('msg');
  const path = `chatMessages/${id}`;
  const docPayload: Record<string, unknown> = {
    id,
    userId: input.userId,
    senderRole: input.senderRole,
    senderName: input.senderName.trim().slice(0, 80) || 'Shopper',
    senderEmoji: input.senderEmoji.slice(0, 8) || '🛍️',
    text: input.text.trim().slice(0, 1000),
    createdAt: serverTimestamp(),
  };
  if (input.productId) docPayload.productId = input.productId.slice(0, 128);
  if (input.productTitle) docPayload.productTitle = input.productTitle.slice(0, 120);

  try {
    await setDoc(doc(db, 'chatMessages', id), docPayload);
    return {
      id,
      userId: input.userId,
      senderRole: input.senderRole,
      senderName: String(docPayload.senderName),
      senderEmoji: String(docPayload.senderEmoji),
      productId: input.productId,
      productTitle: input.productTitle,
      text: String(docPayload.text),
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUserOrders(userId: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        items: Array.isArray(data.items) ? (data.items as CartItem[]) : [],
        subtotal: Number(data.subtotal || 0),
        shippingCost: Number(data.shippingCost || 0),
        total: Number(data.total || 0),
        shipping: data.shipping as ShippingInfo,
        paymentMethod: data.paymentMethod === 'cod' ? 'cod' : 'card',
        status: 'Confirmed',
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOrderInFirestore(input: {
  userId: string;
  items: CartItem[];
  shipping: ShippingInfo;
  paymentMethod: PaymentMethod;
}): Promise<Order> {
  const id = `ORD_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const path = `orders/${id}`;
  const totals = calculateCartTotals(input.items);

  const sanitizedItems = input.items.slice(0, 50).map((item) => ({
    productId: item.productId,
    title: item.title,
    category: item.category,
    price: item.price,
    variant: item.variant,
    quantity: item.quantity,
    emoji: item.emoji,
  }));

  const cleanShipping: ShippingInfo = {
    fullName: input.shipping.fullName.trim().slice(0, 120),
    email: input.shipping.email.trim().slice(0, 160),
    phone: input.shipping.phone.trim().slice(0, 40),
    address: input.shipping.address.trim().slice(0, 200),
    city: input.shipping.city.trim().slice(0, 100),
    postalCode: input.shipping.postalCode.trim().slice(0, 30),
  };

  try {
    await setDoc(doc(db, 'orders', id), {
      id,
      userId: input.userId,
      items: sanitizedItems,
      subtotal: totals.subtotal,
      shippingCost: totals.shippingCost,
      total: totals.total,
      shipping: cleanShipping,
      paymentMethod: input.paymentMethod,
      status: 'Confirmed',
      createdAt: serverTimestamp(),
    });
    return {
      id,
      userId: input.userId,
      items: sanitizedItems,
      subtotal: totals.subtotal,
      shippingCost: totals.shippingCost,
      total: totals.total,
      shipping: cleanShipping,
      paymentMethod: input.paymentMethod,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
