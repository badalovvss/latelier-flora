'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Search, Sparkles } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();
  const totalItems = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const [mounted, setMounted] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { href: '/', label: 'Ana Səhifa' },
    { href: '/catalog', label: 'Kolleksiya' },
    { href: '/track', label: 'Sifarişi İzlə' },
  ];

  const badgeCount = mounted ? totalItems : 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#09090B]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brend Loqosu */}
        <motion.div whileTap={{ scale: 0.96 }}>
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/[0.07] border border-white/20 text-white flex items-center justify-center group-hover:scale-105 group-hover:bg-white/[0.14] transition-all duration-300">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-2xl font-semibold tracking-wider text-white leading-none">
                L&apos;ATELIER
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#A1A1AA] mt-0.5">
                Flora &amp; Gifts
              </span>
            </div>
          </Link>
        </motion.div>

        {/* Mərkəzi Desktop Naviqasiya (Sürüşən Alt Xətt) */}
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
                className={`text-sm font-medium transition-colors relative py-1.5 active:scale-95 ${
                  isActive
                    ? 'text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-indicator"
                    transition={{
                      type: 'spring',
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sağ Əməliyyat Düymələri */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/track"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-[#E4E4E7] hover:text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Sifariş statusu</span>
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={openCart}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            aria-label="Səbəti aç"
            className="relative inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white hover:bg-[#E4E4E7] text-[#09090B] text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Səbət</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#09090B] text-white text-[11px] font-bold overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={badgeCount}
                  initial={{ y: -12, opacity: 0, scale: 0.7 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 12, opacity: 0, scale: 0.7 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                >
                  {badgeCount}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.button>
        </div>
      </div>

      {/* Mobil Alt Keçidlər (Sürüşən Aktiv Kapsul) */}
      <div className="flex md:hidden items-center justify-around border-t border-white/10 px-2 py-1.5 bg-[#09090B] text-xs">
        {navLinks.map((link) => {
          const isActive =
            link.href === '/'
              ? pathname === '/'
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`relative px-3.5 py-1.5 rounded-full font-medium transition-colors active:scale-95 ${
                isActive ? 'text-[#09090B]' : 'text-[#A1A1AA]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 32,
                  }}
                  className="absolute inset-0 rounded-full bg-white"
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Scroll İrəliləyiş Xətti */}
      <motion.div
        style={{ scaleX, transformOrigin: '0%' }}
        className="h-[2px] w-full bg-gradient-to-r from-[#52525B] via-[#A1A1AA] to-white"
      />
    </header>
  );
}