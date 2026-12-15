import type { Product } from '../types';
import { formatCurrency } from '../utils/storeLogic';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onQuickAdd }: ProductCardProps) {
  return (
    <article className="group flex flex-col bg-white border border-[#E4E1DA] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(product.id)}
        aria-label={`View ${product.title}`}
        className="relative aspect-[4/3] w-full bg-[#F2F0EC] flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-[#575651]">
            <span className="text-5xl leading-none" aria-hidden="true">
              {product.emoji}
            </span>
          </div>
        )}
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#73716A]">
            <span className="uppercase tracking-wider">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product.id)}
            className="mt-1.5 text-left block w-full cursor-pointer"
          >
            <h3 className="text-base font-semibold text-[#171715] leading-snug group-hover:underline">
              {product.title}
            </h3>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F2F0EC]">
          <span className="font-mono text-sm font-medium text-[#171715] tabular-nums">
            {formatCurrency(product.price)}
          </span>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => onQuickAdd(product)}
            aria-label={`Add ${product.title} to bag`}
            className="px-3.5 py-2 text-xs font-medium rounded-md border border-[#171715] text-[#171715] hover:bg-[#171715] hover:text-[#F9F8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </article>
  );
}
