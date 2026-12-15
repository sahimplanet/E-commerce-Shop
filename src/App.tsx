import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AuthPanel } from './components/AuthPanel';
import { BuyPromptModal } from './components/BuyPromptModal';
import { CartDrawer } from './components/CartDrawer';
import { ChatDrawer } from './components/ChatDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import {
  auth,
  mapFirebaseUserToProfile,
  signOut,
} from './lib/firebase';
import {
  createOrderInFirestore,
  createProductInFirestore,
  deleteProductInFirestore,
  listProducts,
  listUserChatMessages,
  listUserOrders,
  sendChatMessageInFirestore,
  syncUserProfile,
  updateUserAvatarOrName,
} from './lib/storeService';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { StudioPage } from './pages/StudioPage';
import type {
  CartItem,
  ChatMessage,
  Order,
  PaymentMethod,
  Product,
  RoutePath,
  ShippingInfo,
  User,
} from './types';
import { calculateCartTotals } from './utils/storeLogic';

const CART_STORAGE_KEY = 'kanso_bag_v1';
const GUEST_CHAT_STORAGE_KEY = 'kanso_guest_chat_v1';

function parseRoute(pathname: string): RoutePath {
  if (pathname === '/shop') return { page: 'shop' };
  if (pathname === '/collections') return { page: 'collections' };
  if (pathname === '/studio') return { page: 'studio' };
  if (pathname === '/cart') return { page: 'cart' };
  if (pathname === '/checkout') return { page: 'checkout' };
  if (pathname === '/signin') return { page: 'signin' };
  if (pathname === '/account') return { page: 'account' };
  if (pathname.startsWith('/product/')) {
    const productId = decodeURIComponent(pathname.slice('/product/'.length));
    if (productId) return { page: 'product', productId };
  }
  return { page: 'home' };
}

function StorefrontApp() {
  const [route, setRoute] = useState<RoutePath>(() =>
    parseRoute(window.location.pathname),
  );
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CHAT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatProduct, setChatProduct] = useState<Product | null>(null);
  const [buyPromptState, setBuyPromptState] = useState<{
    product: Product;
    variant: string;
    quantity: number;
  } | null>(null);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const base = mapFirebaseUserToProfile(fbUser);
          const synced = await syncUserProfile(base);
          setUser(synced);
        } catch {
          setUser(mapFirebaseUserToProfile(fbUser));
        }
      } else {
        setUser(null);
        setOrders([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public product catalog (empty by default, zero demo data)
  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    listProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((err) => {
        console.error('Failed to load products:', err);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load user-scoped chat & orders once auth is ready and user is signed in
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.all([listUserOrders(user.id), listUserChatMessages(user.id)])
      .then(([userOrders, userMsgs]) => {
        if (!active) return;
        setOrders(userOrders);
        if (userMsgs.length > 0) {
          setMessages(userMsgs);
        }
      })
      .catch((err) => {
        console.error('Failed to load account records:', err);
      });
    return () => {
      active = false;
    };
  }, [authReady, user?.id]);

  const addItemToCart = useCallback(
    (product: Product, variant: string, quantity: number, openDrawer = true) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.productId === product.id && i.variant === variant,
        );
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            title: product.title,
            category: product.category,
            price: product.price,
            variant,
            quantity,
            emoji: product.emoji,
            imageUrl: product.imageUrl,
          },
        ];
      });
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const handleUpdateQty = useCallback(
    (productId: string, variant: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId && item.variant === variant
              ? { ...item, quantity: item.quantity + delta }
              : item,
          )
          .filter((item) => item.quantity > 0),
      );
    },
    [],
  );

  const handleRemoveItem = useCallback((productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant),
      ),
    );
  }, []);

  const handleBuyNow = useCallback(
    (product: Product, variant: string, quantity: number) => {
      setBuyPromptState({ product, variant, quantity });
    },
    [],
  );

  const handleConfirmChatOnBuy = useCallback(() => {
    if (!buyPromptState) return;
    addItemToCart(
      buyPromptState.product,
      buyPromptState.variant,
      buyPromptState.quantity,
      false,
    );
    setChatProduct(buyPromptState.product);
    setBuyPromptState(null);
    setChatOpen(true);
  }, [buyPromptState, addItemToCart]);

  const handleProceedCheckoutOnBuy = useCallback(() => {
    if (!buyPromptState) return;
    addItemToCart(
      buyPromptState.product,
      buyPromptState.variant,
      buyPromptState.quantity,
      false,
    );
    setBuyPromptState(null);
    navigate('/checkout');
  }, [buyPromptState, addItemToCart, navigate]);

  const handleSendMessage = useCallback(
    async (
      text: string,
      product: Product | null,
      senderRole: 'buyer' | 'seller' = 'buyer',
    ) => {
      if (user) {
        const msg = await sendChatMessageInFirestore({
          userId: user.id,
          senderRole,
          senderName: senderRole === 'seller' ? 'Store Concierge' : user.name,
          senderEmoji: senderRole === 'seller' ? '🏪' : user.avatarEmoji,
          productId: product?.id,
          productTitle: product?.title,
          text,
        });
        setMessages((prev) => [...prev, msg]);
      } else {
        const localMsg: ChatMessage = {
          id: `msg_local_${Date.now()}`,
          senderRole,
          senderName: senderRole === 'seller' ? 'Store Concierge' : 'Guest Buyer',
          senderEmoji: senderRole === 'seller' ? '🏪' : '🛍️',
          productId: product?.id,
          productTitle: product?.title,
          text,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => {
          const next = [...prev, localMsg];
          try {
            localStorage.setItem(GUEST_CHAT_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      }
    },
    [user],
  );

  const handleCreateProduct = useCallback(
    async (input: {
      title: string;
      category: string;
      price: number;
      stock: number;
      description: string;
      variants: string[];
      emoji: string;
      imageUrl?: string;
    }) => {
      if (!user) throw new Error('Please sign in first.');
      const created = await createProductInFirestore({
        ownerId: user.id,
        ...input,
      });
      setProducts((prev) => [created, ...prev]);
    },
    [user],
  );

  const handleDeleteProduct = useCallback(async (productId: string) => {
    await deleteProductInFirestore(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const handlePlaceOrder = useCallback(
    async (payload: {
      shipping: ShippingInfo;
      paymentMethod: PaymentMethod;
    }): Promise<Order> => {
      if (!user) throw new Error('Please sign in before checkout.');
      const order = await createOrderInFirestore({
        userId: user.id,
        items: cart,
        shipping: payload.shipping,
        paymentMethod: payload.paymentMethod,
      });
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    },
    [user, cart],
  );

  const handleChangeEmoji = useCallback(
    async (emoji: string) => {
      if (!user) return;
      await updateUserAvatarOrName(user.id, { avatarEmoji: emoji });
      setUser((prev) => (prev ? { ...prev, avatarEmoji: emoji } : prev));
    },
    [user],
  );

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    navigate('/');
  }, [navigate]);

  const { itemCount } = calculateCartTotals(cart);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#171715]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        cartCount={itemCount}
        onOpenCart={() => setCartOpen(true)}
        user={user}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            products={products}
            loading={loadingProducts}
            onNavigate={navigate}
            onSelectProduct={(id) => navigate(`/product/${encodeURIComponent(id)}`)}
            onQuickAdd={(p) => addItemToCart(p, p.variants[0] || 'Standard', 1)}
          />
        )}

        {route.page === 'shop' && (
          <ShopPage
            products={products}
            onNavigate={navigate}
            onSelectProduct={(id) => navigate(`/product/${encodeURIComponent(id)}`)}
            onQuickAdd={(p) => addItemToCart(p, p.variants[0] || 'Standard', 1)}
          />
        )}

        {route.page === 'collections' && (
          <CollectionsPage
            products={products}
            onNavigate={navigate}
            onSelectProduct={(id) => navigate(`/product/${encodeURIComponent(id)}`)}
            onQuickAdd={(p) => addItemToCart(p, p.variants[0] || 'Standard', 1)}
          />
        )}

        {route.page === 'product' && (
          <ProductDetailPage
            product={products.find((p) => p.id === route.productId)}
            onBack={() => navigate('/shop')}
            onAddToBag={(p, variant, qty) => addItemToCart(p, variant, qty)}
            onBuyNow={handleBuyNow}
            onOpenChat={(p) => {
              setChatProduct(p);
              setChatOpen(true);
            }}
          />
        )}

        {route.page === 'studio' && (
          <StudioPage
            user={user}
            products={products}
            messages={messages}
            onAuthSuccess={(u) => setUser(u)}
            onCreateProduct={handleCreateProduct}
            onDeleteProduct={handleDeleteProduct}
            onSendSellerReply={(text) =>
              handleSendMessage(text, chatProduct, 'seller')
            }
          />
        )}

        {route.page === 'cart' && (
          <CartPage
            items={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onNavigate={navigate}
            onOpenChat={() => setChatOpen(true)}
          />
        )}

        {route.page === 'checkout' && (
          <CheckoutPage
            user={user}
            items={cart}
            onAuthSuccess={(u) => setUser(u)}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
            onOpenChat={() => setChatOpen(true)}
          />
        )}

        {route.page === 'signin' && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 flex justify-center">
            <AuthPanel
              onSuccess={(u) => {
                setUser(u);
                navigate('/account');
              }}
            />
          </div>
        )}

        {route.page === 'account' &&
          (user ? (
            <AccountPage
              user={user}
              orders={orders}
              onChangeEmoji={handleChangeEmoji}
              onSignOut={handleSignOut}
              onNavigate={navigate}
            />
          ) : (
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 flex justify-center">
              <AuthPanel
                onSuccess={(u) => setUser(u)}
                heading="Sign in to view your account"
              />
            </div>
          ))}
      </main>

      <footer className="border-t border-[#E4E1DA] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#73716A]">
          <p>© {new Date().getFullYear()} Kanso Goods. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop');
              }}
              className="hover:text-[#171715]"
            >
              Shop
            </a>
            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                navigate('/studio');
              }}
              className="hover:text-[#171715]"
            >
              Studio
            </a>
            <a
              href="/checkout"
              onClick={(e) => {
                e.preventDefault();
                navigate('/checkout');
              }}
              className="hover:text-[#171715]"
            >
              Checkout
            </a>
          </div>
        </div>
      </footer>

      <BuyPromptModal
        product={buyPromptState?.product ?? null}
        selectedVariant={buyPromptState?.variant ?? 'Standard'}
        onConfirmChat={handleConfirmChatOnBuy}
        onProceedCheckout={handleProceedCheckoutOnBuy}
        onClose={() => setBuyPromptState(null)}
      />

      <ChatDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        messages={messages}
        activeProduct={chatProduct}
        user={user}
        onSendMessage={(text, prod) => handleSendMessage(text, prod, 'buyer')}
        onProceedToCheckout={() => {
          setChatOpen(false);
          navigate('/checkout');
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onViewBag={() => {
          setCartOpen(false);
          navigate('/cart');
        }}
        onCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
        onOpenChat={() => {
          setCartOpen(false);
          setChatOpen(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
