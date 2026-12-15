import { ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface HomePageProps {
  products: Product[];
  loading: boolean;
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function HomePage({
  products,
  loading,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const featured = products.slice(0, 6);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="border-b border-[#E4E1DA] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
            <div>
              <p className="text-xs font-medium text-[#73716A] mb-4">
                Kanso Goods · Storefront
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-tight text-[#171715] [text-wrap:balance]">
                Thoughtful objects for everyday spaces.
              </h1>
              <p className="mt-5 text-base text-[#575651] leading-relaxed max-w-md">
                A clean, direct-to-consumer storefront built for curated releases,
                live pre-purchase buyer chat, and verified checkout.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>Browse Catalog</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/studio')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#D4D0C7] bg-white text-[#171715] text-sm font-medium hover:bg-[#F9F8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/9] lg:h-full w-full rounded-lg overflow-hidden bg-[#F2F0EC] border border-[#E4E1DA]">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/storefront_atelier_hero_1797318016539.jpg"
                  alt="Minimalist architectural showroom with travertine stone plinth"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <span className="text-4xl mb-2" aria-hidden="true">
                    🏛️
                  </span>
                  <p className="font-display text-lg text-[#171715]">
                    Kanso Goods Showroom
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#73716A]">
              Catalog
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-[#171715]">
              Featured Releases
            </h2>
          </div>

          {products.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="text-sm font-medium text-[#171715] hover:underline inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <span>View all ({products.length})</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E4E1DA] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F2F0EC]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#F2F0EC] rounded" />
                  <div className="h-4 w-44 bg-[#F2F0EC] rounded" />
                  <div className="h-4 w-16 bg-[#F2F0EC] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-white border border-[#E4E1DA] rounded-lg p-10 sm:p-14 text-center">
            <span className="text-4xl block mb-3" aria-hidden="true">
              📦
            </span>
            <h3 className="font-display text-xl font-medium text-[#171715]">
              No products published yet
            </h3>
            <p className="mt-2 text-sm text-[#575651] max-w-md mx-auto leading-relaxed">
              This storefront starts clean with no placeholder catalog items. Publish
              your first item in Studio to open the catalog.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/studio')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Open Store Studio</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>

      {/* Storefront Architecture / Craftsmanship */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="border-t border-[#E4E1DA] pt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#73716A]">01.</p>
            <h3 className="text-base font-semibold text-[#171715]">
              Direct Concierge Chat
            </h3>
            <p className="text-sm text-[#575651] leading-relaxed">
              Ask about materials, sizing, or delivery availability right when
              you are ready to buy.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#73716A]">02.</p>
            <h3 className="text-base font-semibold text-[#171715]">
              Verified Account Checkout
            </h3>
            <p className="text-sm text-[#575651] leading-relaxed">
              Sign in with Google, Email and password, or Meta before completing
              your order and tracking receipts.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#73716A]">03.</p>
            <h3 className="text-base font-semibold text-[#171715]">
              Complimentary Shipping
            </h3>
            <p className="text-sm text-[#575651] leading-relaxed">
              Orders of $150 or more ship free with clear, itemized pricing from
              bag to confirmation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
