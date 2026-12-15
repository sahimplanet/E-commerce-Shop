import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';
import {
  extractCategories,
  filterAndSortProducts,
  type SortOption,
} from '../utils/storeLogic';

interface ShopPageProps {
  products: Product[];
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ShopPage({
  products,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}: ShopPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const categories = useMemo(() => extractCategories(products), [products]);
  const visibleProducts = useMemo(
    () => filterAndSortProducts(products, { query, category, sortBy }),
    [products, query, category, sortBy],
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E1DA] pb-6">
        <div>
          <p className="text-xs font-medium text-[#73716A]">
            Storefront
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#171715]">
            Shop All
          </h1>
        </div>
        <p className="text-sm text-[#575651] tabular-nums">
          {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#73716A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="shop-search" className="sr-only">
            Search catalog
          </label>
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products or categories..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md text-[#171715] placeholder:text-[#96938A] focus:outline-none focus:border-[#171715]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {categories.length > 0 && (
            <div className="flex items-center gap-1 p-1 bg-[#F2F0EC] rounded-md overflow-x-auto">
              {['All', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-white text-[#171715] border border-[#E4E1DA]'
                      : 'text-[#575651] hover:text-[#171715]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div>
            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2.5 text-xs font-medium bg-white border border-[#D4D0C7] rounded-md text-[#171715] focus:outline-none focus:border-[#171715]"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Grid or Empty State */}
      {products.length === 0 ? (
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-12 text-center">
          <span className="text-4xl block mb-3" aria-hidden="true">
            🛍️
          </span>
          <h2 className="font-display text-2xl font-medium text-[#171715]">
            Your catalog is empty
          </h2>
          <p className="mt-2 text-sm text-[#575651] max-w-md mx-auto leading-relaxed">
            No demo products are preloaded. Head to Store Studio to publish your
            first listing.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/studio')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product in Studio</span>
          </button>
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="bg-white border border-[#E4E1DA] rounded-lg p-10 text-center">
          <p className="text-sm font-medium text-[#171715]">
            No matching products found
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-4 px-4 py-2 rounded-md border border-[#D4D0C7] text-xs font-medium text-[#171715] hover:bg-[#F9F8F6] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
}
