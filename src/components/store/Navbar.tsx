'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Search, Sparkles } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const totalItems = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { href: '/', label: 'Ana Səhifa' },
    { href: '/catalog', label: 'Kolleksiya' },
    { href: '/track', label: 'Sifarişi İzlə' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0C0C0E]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brend Loqosu */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="w-9 h-9 rounded-full bg-white/[0.06] border border-[#C6A87C]/40 text-[#C6A87C] flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wider text-[#F7F5F0] leading-none">
              L&apos;ATELIER
            </span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#C6A87C] mt-0.5">
              Flora &amp; Gifts
            </span>
          </div>
        </Link>

        {/* Mərkəzi Naviqasiya */}
        <nav className="hidden md:flex items-center gap-9">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive
                    ? 'text-[#F7F5F0]'
                    : 'text-[#9E9B95] hover:text-[#F7F5F0]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C6A87C] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sağ Əməliyyat Düymələri */}
        <div className="flex items-center gap-3">
          <Link
            href="/track"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-[#D6D3CD] hover:text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#C6A87C]" />
            <span>Sifariş statusu</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Səbəti aç"
            className="relative inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-[#F7F5F0] hover:bg-[#C6A87C] text-[#0C0C0E] text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Səbət</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#0C0C0E] text-[#F7F5F0] text-[11px] font-bold">
              {mounted ? totalItems : 0}
            </span>
          </button>
        </div>
      </div>

      {/* Mobil Alt Keçidlər */}
      <div className="flex md:hidden items-center justify-around border-t border-white/10 py-2.5 bg-[#0C0C0E] text-xs">
        {navLinks.map((link) => {
          const isActive =
            link.href === '/'
              ? pathname === '/'
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`font-medium ${
                isActive ? 'text-[#C6A87C]' : 'text-[#9E9B95]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}