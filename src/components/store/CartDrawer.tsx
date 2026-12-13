'use client';

import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    getTotalPrice,
  } = useCartStore();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const totalPrice = getTotalPrice();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Arxa Tündləşmə (Backdrop) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs"
          />

          {/* Sağ Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-cream shadow-2xl border-l border-border-soft flex flex-col"
          >
            {/* Başlıq */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border-soft bg-white/60">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-forest" />
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Səbətiniz
                </h2>
              </div>
              <button
                onClick={closeDrawer}
                className="p-2 rounded-full text-muted hover:text-forest hover:bg-cream-dark transition-colors cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Məhsul Siyahısı */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-cream-dark flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-muted" />
                  </div>
                  <p className="font-serif text-xl text-forest mb-1">
                    Səbətiniz hələ boşdur
                  </p>
                  <p className="text-sm text-muted max-w-xs mb-6">
                    Sevdiklərinizi sevindirmək üçün kolleksiyamızdan zövqünüzə uyğun buket seçin.
                  </p>
                  <Link
                    href="/catalog"
                    onClick={closeDrawer}
                    className="px-6 py-2.5 rounded-full bg-forest text-cream text-sm font-medium hover:bg-forest-light transition-colors"
                  >
                    Kolleksiyaya bax
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 p-3.5 rounded-2xl bg-white border border-border-soft shadow-xs"
                  >
                    <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-cream-dark shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeDrawer}
                            className="font-serif text-lg font-semibold text-forest leading-snug hover:text-terracotta transition-colors"
                          >
                            {item.title}
                          </Link>
                          <button
                            onClick={() => removeItem(item.key)}
                            className="text-muted hover:text-red-600 transition-colors p-1 cursor-pointer"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-cream-dark text-forest">
                          Ölçü: {item.selectedSize}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 border border-border-soft rounded-full px-2 py-0.5 bg-cream/50">
                          <button
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1 text-forest hover:text-terracotta cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="p-1 text-forest hover:text-terracotta cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-forest">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Alt Yekun və Sifarişə Keçid */}
            {items.length > 0 && (
              <div className="p-6 border-t border-border-soft bg-white space-y-4">
                <div className="flex items-center justify-between text-sm text-muted">
                  <span>Çatdırılma (Bakı daxili)</span>
                  <span className="text-forest font-medium">Pulsuz</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl text-forest">Yekun məbləğ</span>
                  <span className="text-xl font-bold text-forest">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="btn-luxury w-full flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-hover text-white py-3.5 px-6 rounded-full font-medium text-sm shadow-md"
                >
                  <span>Sifarişi rəsmiləşdir</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}