'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  ShoppingBag,
  Flower2,
  ExternalLink,
  LogOut,
  Sparkles,
} from 'lucide-react';

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();

  // Login səhifəsində header göstərməyək
  if (pathname === '/admin/login') {
    return null;
  }

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const navItems = [
    {
      href: '/admin',
      label: 'Gələn Sifarişlər',
      icon: ShoppingBag,
    },
    {
      href: '/admin/products',
      label: 'Məhsullar və Stok',
      icon: Flower2,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-forest text-cream border-b border-forest-light shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Sol: Brend və Panel Başlığı */}
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cream/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-gold" />
              </div>
              <div>
                <span className="font-serif text-xl font-semibold tracking-wider text-cream block leading-none">
                  L&apos;ATELIER
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold">
                  Sahibkar Paneli
                </span>
              </div>
            </Link>

            {/* Keçidlər */}
            <nav className="hidden sm:flex items-center gap-2 ml-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-cream text-forest shadow-xs'
                        : 'text-cream/80 hover:text-cream hover:bg-cream/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Sağ: Vitrinə Bax və Çıxış */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-cream/10 hover:bg-cream/20 text-cream transition-colors"
            >
              <span>Sayta bax</span>
              <ExternalLink className="w-3.5 h-3.5 text-gold" />
            </Link>

            <button
              onClick={handleLogout}
              title="Hesabdan çıx"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-cream/75 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıxış</span>
            </button>
          </div>
        </div>

        {/* Mobil Keçidlər */}
        <div className="flex sm:hidden items-center gap-2 pb-3 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-cream text-forest'
                    : 'bg-cream/10 text-cream/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}