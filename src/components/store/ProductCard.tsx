'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import { ShoppingBag, Check, ArrowUpRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  const defaultSize =
    product.size_options && product.size_options.length > 0
      ? product.size_options[0]
      : { label: 'Standart', price_add: 0, desc: 'Standart ölçü' };

  const displayPrice = Number(product.base_price) + Number(defaultSize.price_add);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      x: (0.5 - py) * 7,
      y: (px - 0.5) * 8,
    });
    setGlare({
      x: px * 100,
      y: py * 100,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.in_stock) return;

    addItem({
      productId: product.id,
      title: product.title,
      slug: product.slug,
      imageUrl: product.image_url,
      selectedSize: defaultSize.label,
      unitPrice: displayPrice,
      quantity: 1,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.div
      ref={cardRef}
      whileTap={{ scale: 0.985 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition:
          glare.opacity === 1
            ? 'transform 0.12s ease-out'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="group relative rounded-[1.75rem] bg-white border border-border-soft hover:border-[#09090B]/40 overflow-hidden shadow-[0_10px_30px_-14px_rgba(9,9,11,0.12)] hover:shadow-[0_24px_48px_-16px_rgba(9,9,11,0.22)] transition-shadow duration-500"
    >
      {/* Şüşə Üzərində Süzülən Ağ-Gümüşü İşıq Parıltısı */}
      <div
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle 220px at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.28), transparent 80%)`,
        }}
      />

      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/4.7] w-full overflow-hidden bg-cream-dark">
          <Image
            src={product.image_url}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
              !product.in_stock ? 'opacity-65 grayscale-[30%]' : ''
            }`}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {product.categories?.name && (
            <span className="absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur-md text-[#09090B] border border-black/5">
              {product.categories.name}
            </span>
          )}

          {!product.in_stock && (
            <span className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#09090B]/85 text-white">
              Tükənib
            </span>
          )}

          {product.in_stock && (
            <motion.button
              type="button"
              onClick={handleQuickAdd}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.86 }}
              animate={added ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label="Səbətə əlavə et"
              className={`absolute bottom-3.5 right-3.5 z-30 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors duration-300 cursor-pointer ${
                added
                  ? 'bg-white text-[#09090B] border border-[#09090B]'
                  : 'bg-[#09090B] text-white hover:bg-[#27272A] opacity-95 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 45 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Check className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="bag"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-ink leading-snug group-hover:text-[#52525B] transition-colors line-clamp-1">
              {product.title}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-[#09090B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-base font-bold text-[#09090B]">
              {formatPrice(displayPrice)}
            </span>
            <span className="text-[11px] text-muted">
              {defaultSize.label} ölçü
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}