import { CheckCircle2, Lock, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { AuthPanel } from '../components/AuthPanel';
import type {
  CartItem,
  Order,
  PaymentMethod,
  ShippingInfo,
  User,
} from '../types';
import {
  calculateCartTotals,
  formatCurrency,
  validateShippingInput,
} from '../utils/storeLogic';

interface CheckoutPageProps {
  user: User | null;
  items: CartItem[];
  onAuthSuccess: (user: User) => void;
  onPlaceOrder: (payload: {
    shipping: ShippingInfo;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
  onNavigate: (path: string) => void;
  onOpenChat: () => void;
}

export function CheckoutPage({
  user,
  items,
  onAuthSuccess,
  onPlaceOrder,
  onNavigate,
  onOpenChat,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = calculateCartTotals(items);

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#1F5E3B]">
            <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-mono uppercase tracking-wider">
                Order {confirmedOrder.id} · {confirmedOrder.status}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#171715]">
                Thank you for your order
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#575651] leading-relaxed">
            Preparing shipment to {confirmedOrder.shipping.address},{' '}
            {confirmedOrder.shipping.city} {confirmedOrder.shipping.postalCode}.
          </p>

          <div className="border-t border-b border-[#E4E1DA] py-4 space-y-2.5 text-sm">
            {confirmedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex justify-between gap-4"
              >
                <span className="text-[#171715]">
                  {item.emoji} {item.title} ({item.variant}) × {item.quantity}
                </span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-[#F2F0EC] font-semibold">
              <span>Total Paid ({confirmedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'})</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/account')}
              className="px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] cursor-pointer"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="px-5 py-2.5 rounded-md border border-[#D4D0C7] text-sm font-medium text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mandatory Checkout Sign-In Gate: Tell shopper to sign in before checkout
  if (!user) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <div
            role="region"
            aria-label="Sign in required before checkout"
            className="bg-white border border-[#171715] rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-4"
          >
            <div className="w-11 h-11 rounded-md bg-[#F2F0EC] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#171715]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-medium text-[#171715]">
                Please sign in before checkout
              </h1>
              <p className="mt-1 text-sm text-[#575651] leading-relaxed">
                Sign in with Continue with Google, Email and password, or Continue
                with Meta to protect your order and unlock shipping checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7">
              <AuthPanel
                onSuccess={(signedInUser) => {
                  setFullName(signedInUser.name);
                  setEmail(signedInUser.email);
                  onAuthSuccess(signedInUser);
                }}
                heading="Sign in to continue"
                subheading="Your bag items remain saved while you sign in."
              />
            </div>

            <aside className="md:col-span-5 bg-white border border-[#E4E1DA] rounded-lg p-6 space-y-4">
              <h2 className="font-display text-lg font-medium text-[#171715]">
                Bag Summary ({totals.itemCount})
              </h2>
              {items.length === 0 ? (
                <p className="text-sm text-[#73716A]">Your bag is currently empty.</p>
              ) : (
                <>
                  <div className="space-y-2 text-sm border-b border-[#F2F0EC] pb-3">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variant}`}
                        className="flex justify-between gap-2"
                      >
                        <span className="text-[#575651] truncate">
                          {item.title} × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(totals.total)}
                    </span>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={onOpenChat}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-[#D4D0C7] text-xs font-medium text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Need help? Open Store Chat</span>
              </button>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Your bag is empty. Add an item before placing an order.');
      return;
    }

    const shipping: ShippingInfo = {
      fullName: fullName || user.name,
      email: email || user.email,
      phone,
      address,
      city,
      postalCode,
    };

    const validationError = validateShippingInput(shipping);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const order = await onPlaceOrder({ shipping, paymentMethod });
      setConfirmedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-[#E4E1DA] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#73716A]">
            Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#171715]">
            Shipping &amp; Payment
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#575651]">
          <span aria-hidden="true">{user.avatarEmoji}</span>
          <span>Signed in as {user.name}</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-12 text-center">
          <h2 className="font-display text-2xl font-medium text-[#171715]">
            Your bag is empty
          </h2>
          <p className="mt-2 text-sm text-[#575651]">
            Add at least one item from the catalog to complete checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="mt-6 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-7 bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-medium text-[#171715]">
              Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ship-name"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="ship-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
              <div>
                <label
                  htmlFor="ship-email"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Contact email
                </label>
                <input
                  id="ship-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ship-phone"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Phone number
              </label>
              <input
                id="ship-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 019 2834"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div>
              <label
                htmlFor="ship-address"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Street address
              </label>
              <input
                id="ship-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="42 Mercer Street, Apt 3B"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ship-city"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  City
                </label>
                <input
                  id="ship-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New York"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
              <div>
                <label
                  htmlFor="ship-postal"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Postal code
                </label>
                <input
                  id="ship-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10013"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#D4D0C7] rounded-md focus:outline-none focus:border-[#171715]"
                />
              </div>
            </div>

            <div className="pt-2">
              <span className="block text-xs font-medium text-[#171715] mb-2">
                Payment method
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  aria-pressed={paymentMethod === 'card'}
                  className={`p-3.5 rounded-md border text-left text-sm font-medium cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#171715] bg-[#F2F0EC] text-[#171715]'
                      : 'border-[#D4D0C7] bg-white text-[#575651]'
                  }`}
                >
                  Credit / Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  aria-pressed={paymentMethod === 'cod'}
                  className={`p-3.5 rounded-md border text-left text-sm font-medium cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#171715] bg-[#F2F0EC] text-[#171715]'
                      : 'border-[#D4D0C7] bg-white text-[#575651]'
                  }`}
                >
                  Cash on Delivery (COD)
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-[#9E2A2B] bg-[#FDF4F4] border border-[#E8C5C5] rounded-md px-3 py-2"
              >
                {error}
              </p>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#171715]">
              Order Summary
            </h2>

            <div className="divide-y divide-[#F2F0EC] text-sm">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="py-3 flex justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-[#171715]">
                      {item.emoji} {item.title}
                    </p>
                    <p className="text-xs text-[#73716A]">
                      {item.variant} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm border-t border-[#E4E1DA] pt-4">
              <div className="flex justify-between">
                <span className="text-[#575651]">Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#575651]">Shipping</span>
                <span className="font-mono tabular-nums">
                  {totals.shippingCost === 0
                    ? 'Complimentary'
                    : formatCurrency(totals.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#F2F0EC]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-3 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Confirming Order...'
                : `Place Order · ${formatCurrency(totals.total)}`}
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-medium text-[#575651] hover:text-[#171715] cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Ask Store Concierge in Chat</span>
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
