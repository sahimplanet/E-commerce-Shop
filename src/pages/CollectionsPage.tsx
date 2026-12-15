import { ArrowRight, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';
import { extractCategories } from '../utils/storeLogic';

interface CollectionsPageProps {
  products: Product[];
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function CollectionsPage({
  products,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}: CollectionsPageProps) {
  const categories = useMemo(() => extractCategories(products), [products]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="border-b border-[#E4E1DA] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#73716A]">
            Archive
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#171715]">
            Collections
          </h1>
        </div>
        <p className="text-sm text-[#575651] tabular-nums">
          {categories.length} {categories.length === 1 ? 'collection' : 'collections'}
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-12 text-center">
          <span className="text-4xl block mb-3" aria-hidden="true">
            🗂️
          </span>
          <h2 className="font-display text-2xl font-medium text-[#171715]">
            No collections yet
          </h2>
          <p className="mt-2 text-sm text-[#575651] max-w-md mx-auto leading-relaxed">
            Collections are automatically organized from the categories you assign
            when publishing items in Studio.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/studio')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create First Collection Item</span>
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {categories.map((cat) => {
            const group = products.filter((p) => p.category === cat);
            return (
              <section key={cat} className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium text-[#171715]">
                      {cat}
                    </h2>
                    <p className="text-xs text-[#73716A] tabular-nums">
                      {group.length} {group.length === 1 ? 'piece' : 'pieces'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/shop')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171715] hover:underline cursor-pointer"
                  >
                    <span>Browse in Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={onSelectProduct}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
