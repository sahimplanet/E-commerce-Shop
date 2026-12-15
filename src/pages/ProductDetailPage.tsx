import { ArrowLeft, MessageSquare, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/storeLogic';

interface ProductDetailPageProps {
  product: Product | undefined;
  onBack: () => void;
  onAddToBag: (product: Product, variant: string, quantity: number) => void;
  onBuyNow: (product: Product, variant: string, quantity: number) => void;
  onOpenChat: (product: Product) => void;
}

export function ProductDetailPage({
  product,
  onBack,
  onAddToBag,
  onBuyNow,
  onOpenChat,
}: ProductDetailPageProps) {
  const [selectedVariant, setSelectedVariant] = useState(
    product?.variants[0] || 'Standard',
  );
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-medium text-[#171715]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-[#575651]">
          This item may have been removed or is not yet published.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Shop</span>
        </button>
      </div>
    );
  }

  const activeVariant = product.variants.includes(selectedVariant)
    ? selectedVariant
    : product.variants[0] || 'Standard';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#575651] hover:text-[#171715] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Shop</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Product Visual */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full rounded-lg bg-[#F2F0EC] border border-[#E4E1DA] overflow-hidden flex items-center justify-center">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-7xl" aria-hidden="true">
                {product.emoji}
              </span>
            )}
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#73716A]">
              <span className="uppercase tracking-wider">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-medium text-[#171715] leading-tight">
              {product.title}
            </h1>
            <p className="mt-3 font-mono text-xl font-medium text-[#171715] tabular-nums">
              {formatCurrency(product.price)}
            </p>
          </div>

          <p className="text-sm text-[#575651] leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div>
            <span className="block text-xs font-medium text-[#171715] mb-2">
              Option: <span className="text-[#575651]">{activeVariant}</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={activeVariant === variant}
                  className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    activeVariant === variant
                      ? 'border-[#171715] bg-[#171715] text-[#F9F8F6]'
                      : 'border-[#D4D0C7] bg-white text-[#171715] hover:bg-[#F9F8F6]'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Stepper */}
          <div>
            <span className="block text-xs font-medium text-[#171715] mb-2">
              Quantity
            </span>
            <div className="inline-flex items-center border border-[#D4D0C7] rounded-md bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F9F8F6] cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-4 text-sm font-mono tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F9F8F6] cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onBuyNow(product, activeVariant, quantity)}
              className="w-full px-5 py-3 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {product.stock > 0 ? 'Buy Now' : 'Out of Stock'}
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddToBag(product, activeVariant, quantity)}
              className="w-full px-5 py-3 rounded-md border border-[#171715] bg-white text-[#171715] text-sm font-medium hover:bg-[#F9F8F6] transition-colors min-h-[44px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Add to Bag
            </button>

            <button
              type="button"
              onClick={() => onOpenChat(product)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-[#575651] hover:text-[#171715] cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Ask Store Concierge in Chat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
