import { ArrowRight, MessageSquare, Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../types';
import { calculateCartTotals, formatCurrency } from '../utils/storeLogic';

interface CartPageProps {
  items: CartItem[];
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onNavigate: (path: string) => void;
  onOpenChat: () => void;
}

export function CartPage({
  items,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
  onOpenChat,
}: CartPageProps) {
  const totals = calculateCartTotals(items);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-[#E4E1DA] pb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#73716A]">
            Order Review
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#171715]">
            Shopping Bag
          </h1>
        </div>
        <p className="text-sm text-[#575651] tabular-nums">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-12 text-center">
          <span className="text-4xl block mb-3" aria-hidden="true">
            🛍️
          </span>
          <h2 className="font-display text-2xl font-medium text-[#171715]">
            Your bag is empty
          </h2>
          <p className="mt-2 text-sm text-[#575651] max-w-md mx-auto">
            Browse the storefront to add items to your bag before checking out.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/shop')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] cursor-pointer"
          >
            <span>Browse Shop</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E4E1DA] rounded-lg divide-y divide-[#F2F0EC]">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-md bg-[#F2F0EC] flex items-center justify-center shrink-0 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl" aria-hidden="true">
                        {item.emoji}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#73716A]">
                      {item.category}
                    </p>
                    <h2 className="text-base font-semibold text-[#171715]">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#575651]">Option: {item.variant}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center border border-[#D4D0C7] rounded-md">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.variant, -1)}
                      aria-label={`Decrease quantity of ${item.title}`}
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#F9F8F6] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-xs font-mono tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.variant, 1)}
                      aria-label={`Increase quantity of ${item.title}`}
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#F9F8F6] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <span className="font-mono text-sm font-medium text-[#171715] tabular-nums w-20 text-right">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId, item.variant)}
                    aria-label={`Remove ${item.title}`}
                    className="p-2 text-[#73716A] hover:text-[#9E2A2B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-white border border-[#E4E1DA] rounded-lg p-6 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#171715]">
              Summary
            </h2>

            <div className="space-y-2.5 text-sm border-b border-[#F2F0EC] pb-4">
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
            </div>

            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(totals.total)}
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/checkout')}
                className="w-full px-5 py-3 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer"
              >
                Proceed to Checkout
              </button>

              <button
                type="button"
                onClick={onOpenChat}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-[#D4D0C7] text-xs font-medium text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Chat with Store Before Buying</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
