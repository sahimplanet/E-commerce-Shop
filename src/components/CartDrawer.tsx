import { MessageSquare, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  formatCurrency,
} from '../utils/storeLogic';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onViewBag: () => void;
  onCheckout: () => void;
  onOpenChat: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onViewBag,
  onCheckout,
  onOpenChat,
}: CartDrawerProps) {
  if (!open) return null;

  const totals = calculateCartTotals(items);
  const progressPct = Math.min(
    100,
    Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#E4E1DA] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E4E1DA] flex items-center justify-between">
          <h2 id="bag-drawer-title" className="font-display text-xl font-medium">
            Shopping Bag ({totals.itemCount})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 rounded-md text-[#575651] hover:bg-[#F2F0EC] hover:text-[#171715] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-5 py-3 bg-[#F9F8F6] border-b border-[#E4E1DA]">
            <p className="text-xs text-[#575651] mb-2">
              {totals.amountToFreeShipping > 0
                ? `Add ${formatCurrency(totals.amountToFreeShipping)} more for complimentary shipping.`
                : 'Your order qualifies for complimentary shipping.'}
            </p>
            <div className="h-1.5 w-full bg-[#E4E1DA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#171715] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <span className="text-4xl mb-3" aria-hidden="true">
                🛍️
              </span>
              <p className="text-sm font-medium text-[#171715]">Your bag is empty</p>
              <p className="mt-1 text-xs text-[#73716A] leading-relaxed">
                Items you add from the storefront will appear here.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex gap-3.5 pb-4 border-b border-[#F2F0EC]"
              >
                <div className="w-16 h-16 rounded-md bg-[#F2F0EC] flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl" aria-hidden="true">
                      {item.emoji}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#171715] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#73716A]">{item.variant}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variant)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 text-[#73716A] hover:text-[#9E2A2B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D4D0C7] rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.variant, -1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="w-8 h-8 flex items-center justify-center text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="px-2.5 text-xs font-mono tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.variant, 1)}
                        aria-label={`Increase quantity of ${item.title}`}
                        className="w-8 h-8 flex items-center justify-center text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-mono font-medium tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-[#E4E1DA] bg-[#F9F8F6] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#575651]">Subtotal</span>
              <span className="font-mono font-medium tabular-nums">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onViewBag}
                className="px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-white text-[#171715] text-sm font-medium hover:bg-[#F2F0EC] transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={onCheckout}
                className="px-4 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenChat}
              className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-medium text-[#575651] hover:text-[#171715] cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Questions before buying? Open Store Chat</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
