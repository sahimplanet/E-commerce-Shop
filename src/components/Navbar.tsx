import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { RoutePath, User } from '../types';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (path: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
}

export function Navbar({
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; path: string; active: boolean; emoji?: string }[] = [
    { label: 'Home', path: '/', active: currentRoute.page === 'home' },
    {
      label: 'Shop',
      path: '/shop',
      active: currentRoute.page === 'shop' || currentRoute.page === 'product',
    },
    {
      label: 'Collections',
      path: '/collections',
      active: currentRoute.page === 'collections',
    },
    { label: 'Studio', path: '/studio', active: currentRoute.page === 'studio' },
    user
      ? {
          label: user.name.split(' ')[0] || 'Account',
          path: '/account',
          active: currentRoute.page === 'account',
          emoji: user.avatarEmoji,
        }
      : {
          label: 'Sign In',
          path: '/signin',
          active: currentRoute.page === 'signin',
        },
  ];

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F9F8F6] border-b border-[#E4E1DA]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-xl font-medium tracking-tight text-[#171715] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171715]"
        >
          Kanso Goods
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575651]"
        >
          {navItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleLinkClick(e, item.path)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171715] ${
                item.active
                  ? 'text-[#171715] border-[#171715]'
                  : 'border-transparent hover:text-[#171715] hover:border-[#C9C5BC]'
              }`}
            >
              {item.emoji && (
                <span aria-hidden="true" className="text-base leading-none">
                  {item.emoji}
                </span>
              )}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#171715] text-[#F9F8F6] rounded-md hover:bg-[#2E2E2A] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E4E1DA] bg-white text-[#171715] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4E1DA] bg-white px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleLinkClick(e, item.path)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium ${
                item.active
                  ? 'bg-[#F2F0EC] text-[#171715]'
                  : 'text-[#575651] hover:bg-[#F9F8F6] hover:text-[#171715]'
              }`}
            >
              {item.emoji && <span aria-hidden="true">{item.emoji}</span>}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
