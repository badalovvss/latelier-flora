'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, SizeOption } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import {
  ShoppingBag,
  Check,
  Sparkles,
  Clock,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Minus,
} from 'lucide-react';

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const sizes: SizeOption[] =
    product.size_options && product.size_options.length > 0
      ? product.size_options
      : [{ label: 'Standart', price_add: 0, desc: 'Standart ölçü' }];

  const [selectedSize, setSelectedSize] = useState<SizeOption>(sizes[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const addItem = useCartStore((state) => state.addItem);

  const currentUnitPrice = Number(product.base_price) + Number(selectedSize.price_add);
  const totalPrice = currentUnitPrice * quantity;

  const handleAddToCart = () => {
    if (!product.in_stock) return;

    addItem({
      productId: product.id,
      title: product.title,
      slug: product.slug,
      imageUrl: product.image_url,
      selectedSize: selectedSize.label,
      unitPrice: currentUnitPrice,
      quantity,
    });

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 5, y: nx * 6 });
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-[#09090B] transition-colors active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kolleksiyaya qayıt</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
        {/* Sol: Zərif 3D Çərçivəli Editorial Fotoşəkil */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.25s ease-out',
            }}
            className="relative aspect-[4/4.3] sm:aspect-[4/4.5] w-full rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden bg-white border border-border-soft shadow-[0_28px_60px_-20px_rgba(9,9,11,0.18)]"
          >
            <Image
              src={product.image_url}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`object-cover transition-transform duration-700 hover:scale-[1.03] ${
                !product.in_stock ? 'opacity-70 grayscale-[25%]' : ''
              }`}
            />

            {product.categories?.name && (
              <span className="absolute top-4 sm:top-5 left-4 sm:left-5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-md text-[#09090B] shadow-2xs">
                {product.categories.name}
              </span>
            )}
          </div>
        </motion.div>

        {/* Sağ: Detallar və Ölçü Seçimi */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6 sm:space-y-7"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09090B] bg-white border border-border-soft px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#09090B]" />
                  Sifariş üçün hazırdır
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 bg-red-50 px-3 py-1 rounded-full">
                  Müvəqqəti tükənib
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink leading-tight">
              {product.title}
            </h1>

            <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-3">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentUnitPrice}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="text-2xl sm:text-3xl font-bold text-[#09090B]"
                >
                  {formatPrice(currentUnitPrice)}
                </motion.span>
              </AnimatePresence>

              {selectedSize.price_add > 0 && (
                <span className="text-xs text-muted">
                  (Standart {formatPrice(product.base_price)} + {formatPrice(selectedSize.price_add)} {selectedSize.label})
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          {/* Ölçü Seçimi (Sürüşən Qara Fon İndikatoru ilə) */}
          <div className="space-y-3 pt-2 border-t border-border-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                Kompozisiya ölçüsünü seçin
              </span>
              <span className="text-xs text-muted">Həcm və çiçək sayı</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sizes.map((size) => {
                const isSelected = selectedSize.label === size.label;
                const optionPrice = Number(product.base_price) + Number(size.price_add);

                return (
                  <motion.button
                    key={size.label}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedSize(size)}
                    className={`relative text-left p-4 rounded-2xl border transition-colors cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'text-white border-[#09090B] shadow-md'
                        : 'bg-white hover:bg-[#FAFAFA] text-ink border-border-soft'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="selected-size-bg"
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-[#09090B]"
                      />
                    )}

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-serif text-lg font-semibold">
                          {size.label}
                        </span>
                        {size.label === 'VIP' && (
                          <Sparkles
                            className={`w-4 h-4 ${
                              isSelected ? 'text-white' : 'text-[#52525B]'
                            }`}
                          />
                        )}
                      </div>

                      <p
                        className={`text-xs leading-snug mb-2.5 ${
                          isSelected ? 'text-[#A1A1AA]' : 'text-muted'
                        }`}
                      >
                        {size.desc}
                      </p>

                      <span
                        className={`text-sm font-bold ${
                          isSelected ? 'text-white' : 'text-[#09090B]'
                        }`}
                      >
                        {formatPrice(optionPrice)}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Say Seçimi və Səbətə At Düyməsi */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <div className="flex items-center justify-between sm:justify-center gap-5 px-5 py-3.5 rounded-full bg-white border border-border-soft">
              <motion.button
                type="button"
                whileTap={{ scale: 0.8 }}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-ink hover:text-[#52525B] cursor-pointer p-1"
                aria-label="Azalt"
              >
                <Minus className="w-4 h-4" />
              </motion.button>

              <div className="w-6 text-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={quantity}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 12, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    className="inline-block text-base font-semibold text-ink"
                  >
                    {quantity}
                  </motion.span>
                </AnimatePresence>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.8 }}
                onClick={() => setQuantity((q) => q + 1)}
                className="text-ink hover:text-[#52525B] cursor-pointer p-1"
                aria-label="Artır"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>

            <motion.button
              type="button"
              disabled={!product.in_stock}
              whileHover={product.in_stock ? { scale: 1.015 } : undefined}
              whileTap={product.in_stock ? { scale: 0.955 } : undefined}
              onClick={handleAddToCart}
              className={`btn-luxury flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-full font-semibold text-sm sm:text-base shadow-lg ${
                !product.in_stock
                  ? 'bg-muted/30 text-muted cursor-not-allowed'
                  : addedFeedback
                  ? 'bg-[#27272A] text-white cursor-pointer'
                  : 'bg-[#09090B] hover:bg-[#27272A] text-white cursor-pointer'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {!product.in_stock ? (
                  <motion.span
                    key="out"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Hal-hazırda mövcud deyil
                  </motion.span>
                ) : addedFeedback ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <Check className="w-5 h-5" />
                    <span>Səbətə əlavə edildi</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="default"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>Səbətə əlavə et — {formatPrice(totalPrice)}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Alt Məlumat Qutusu */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-border-soft space-y-3 text-xs text-ink/85">
            <div className="flex items-start sm:items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Sifariş zamanı çatdırılma tarixini, saat aralığını və pulsuz təbrik kartı mətnini növbəti addımda qeyd edə bilərsiniz.
              </span>
            </div>
            <div className="flex items-start sm:items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Çatdırılmadan əvvəl hazır buketin real fotosu WhatsApp vasitəsilə sizə göndərilir.
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}