import { MessageSquare, X } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/storeLogic';

interface BuyPromptModalProps {
  product: Product | null;
  selectedVariant: string;
  onConfirmChat: () => void;
  onProceedCheckout: () => void;
  onClose: () => void;
}

export function BuyPromptModal({
  product,
  selectedVariant,
  onConfirmChat,
  onProceedCheckout,
  onClose,
}: BuyPromptModalProps) {
  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-prompt-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div className="bg-white border border-[#E4E1DA] rounded-lg max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="w-11 h-11 rounded-md bg-[#F2F0EC] flex items-center justify-center text-2xl shrink-0"
              aria-hidden="true"
            >
              {product.emoji}
            </span>
            <div>
              <h2
                id="buy-prompt-title"
                className="font-display text-xl font-medium text-[#171715]"
              >
                Ready to buy {product.title}?
              </h2>
              <p className="text-xs text-[#575651] tabular-nums">
                {selectedVariant} · {formatCurrency(product.price)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase prompt"
            className="p-2 rounded-md text-[#575651] hover:bg-[#F2F0EC] hover:text-[#171715] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[#575651] leading-relaxed">
          Would you like to open the store chat to ask about sizing, materials, or
          delivery before completing your purchase?
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onConfirmChat}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Yes, open chat</span>
          </button>
          <button
            type="button"
            onClick={onProceedCheckout}
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-white text-[#171715] text-sm font-medium hover:bg-[#F9F8F6] transition-colors min-h-[44px] cursor-pointer"
          >
            No, go to checkout
          </button>
        </div>
      </div>
    </div>
  );
}
