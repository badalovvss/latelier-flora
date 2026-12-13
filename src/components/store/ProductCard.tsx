'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import { ShoppingBag, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.in_stock) return;

    const defaultSize = product.size_options?.[0]?.label || 'Standart';
    addItem({
      productId: product.id,
      title: product.title,
      slug: product.slug,
      imageUrl: product.image_url,
      selectedSize: defaultSize,
      unitPrice: Number(product.base_price),
      quantity: 1,
    });
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="luxury-card group rounded-3xl overflow-hidden flex flex-col"
    >
      {/* Şəkil Bölməsi */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream-dark">
        <Image
          src={product.image_url}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            !product.in_stock ? 'opacity-65 grayscale-[30%]' : ''
          }`}
        />

        {/* Sol Üst: Kateqoriya və ya Stok Nişanı */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          {!product.in_stock ? (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-ink/85 text-cream backdrop-blur-xs">
              Tükənib
            </span>
          ) : (
            product.categories?.name && (
              <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-cream/90 text-forest backdrop-blur-xs shadow-xs">
                {product.categories.name}
              </span>
            )
          )}
        </div>

        {/* Sağ Alt: Sürətli Səbət Düyməsi */}
        {product.in_stock && (
          <button
            onClick={handleQuickAdd}
            title="Səbətə əlavə et"
            aria-label="Səbətə əlavə et"
            className="absolute bottom-3.5 right-3.5 w-11 h-11 rounded-full bg-cream/95 hover:bg-forest text-forest hover:text-cream shadow-md flex items-center justify-center transition-all duration-300 translate-y-1 opacity-95 group-hover:translate-y-0 group-hover:opacity-100 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Mətn və Qiymət Bölməsi */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif text-xl font-semibold text-forest group-hover:text-terracotta transition-colors line-clamp-1">
            {product.title}
          </h3>
          {product.description && (
            <p className="text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3.5 border-t border-border-soft/70 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-muted block">Başlanğıc qiymət</span>
            <span className="text-base font-bold text-forest">
              {formatPrice(product.base_price)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-terracotta group-hover:translate-x-0.5 transition-transform">
            <span>Seçim et</span>
            <Eye className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}