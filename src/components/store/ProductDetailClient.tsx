'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, SizeOption } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import ModelViewer3D from './ModelViewer3D';
import {
  ShoppingBag,
  Check,
  Sparkles,
  Clock,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Minus,
  Image as ImageIcon,
  Rotate3d,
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
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');

  const addItem = useCartStore((state) => state.addItem);

  const currentUnitPrice = Number(product.base_price) + Number(selectedSize.price_add);
  const totalPrice = currentUnitPrice * quantity;

  const has3D = Boolean(product.model_3d_url);
  const sizeScale =
    selectedSize.label === 'VIP' ? 1.22 : selectedSize.label === 'Premium' ? 1.1 : 1;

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

  return (
    <div className="space-y-8">
      {/* Geri Qayıt Keçidi */}
      <div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-forest transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kolleksiyaya qayıt</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sol: Böyük Buket Şəkli və ya 360° 3D Baxış */}
        <div className="lg:col-span-6 space-y-3">
          {has3D && (
            <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-white border border-border-soft shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-forest text-cream shadow-xs'
                    : 'text-forest hover:bg-cream'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Fotoşəkil</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-terracotta text-white shadow-xs'
                    : 'text-forest hover:bg-cream'
                }`}
              >
                <Rotate3d className="w-3.5 h-3.5" />
                <span>360° 3D Görünüş</span>
              </button>
            </div>
          )}

          {viewMode === '3d' && product.model_3d_url ? (
            <ModelViewer3D
              modelUrl={product.model_3d_url}
              sizeMultiplier={sizeScale}
              title={product.title}
              subtitle={`Seçilmiş ölçü: ${selectedSize.label}`}
              heightClass="aspect-[4/4.5] min-h-[420px]"
            />
          ) : (
            <div className="relative aspect-[4/4.5] w-full rounded-[2rem] overflow-hidden bg-cream-dark border-4 border-white shadow-xl">
              <Image
                src={product.image_url}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={`object-cover ${
                  !product.in_stock ? 'opacity-70 grayscale-[25%]' : ''
                }`}
              />

              {product.categories?.name && (
                <span className="absolute top-5 left-5 px-4 py-1.5 rounded-full text-xs font-medium bg-cream/95 text-forest shadow-xs">
                  {product.categories.name}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Sağ: Detallar və Ölçü Seçimi */}
        <div className="lg:col-span-6 space-y-7">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest bg-forest/10 px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
                  Sifariş üçün hazırdır
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 bg-red-100 px-3 py-1 rounded-full">
                  Müvəqqəti tükənib
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-forest leading-tight">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-forest">
                {formatPrice(currentUnitPrice)}
              </span>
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

          {/* Ölçü Seçimi (Standart / Premium / VIP) */}
          <div className="space-y-3 pt-2 border-t border-border-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">
                Kompozisiya ölçüsünü seçin
              </span>
              <span className="text-xs text-muted">Həcm və çiçək sayı</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sizes.map((size) => {
                const isSelected = selectedSize.label === size.label;
                const optionPrice = Number(product.base_price) + Number(size.price_add);

                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`relative text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-forest text-cream border-forest shadow-md'
                        : 'bg-white hover:bg-cream-dark/50 text-forest border-border-soft'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif text-lg font-semibold">
                        {size.label}
                      </span>
                      {size.label === 'VIP' && (
                        <Sparkles
                          className={`w-4 h-4 ${
                            isSelected ? 'text-gold' : 'text-terracotta'
                          }`}
                        />
                      )}
                    </div>

                    <p
                      className={`text-xs leading-snug mb-2.5 ${
                        isSelected ? 'text-cream/80' : 'text-muted'
                      }`}
                    >
                      {size.desc}
                    </p>

                    <span
                      className={`text-sm font-bold ${
                        isSelected ? 'text-gold' : 'text-forest'
                      }`}
                    >
                      {formatPrice(optionPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Say Seçimi və Səbətə At Düyməsi */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="flex items-center justify-between sm:justify-center gap-5 px-5 py-3.5 rounded-full bg-white border border-border-soft">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-forest hover:text-terracotta transition-colors cursor-pointer"
                aria-label="Azalt"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-base font-semibold text-forest w-6 text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="text-forest hover:text-terracotta transition-colors cursor-pointer"
                aria-label="Artır"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.in_stock}
              onClick={handleAddToCart}
              className={`btn-luxury flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-full font-medium text-sm sm:text-base shadow-lg transition-all ${
                !product.in_stock
                  ? 'bg-muted/40 text-muted cursor-not-allowed'
                  : addedFeedback
                  ? 'bg-forest text-cream cursor-pointer'
                  : 'bg-terracotta hover:bg-terracotta-hover text-white cursor-pointer'
              }`}
            >
              {!product.in_stock ? (
                <span>Hal-hazırda mövcud deyil</span>
              ) : addedFeedback ? (
                <>
                  <Check className="w-5 h-5 text-gold" />
                  <span>Səbətə əlavə edildi</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>Səbətə əlavə et — {formatPrice(totalPrice)}</span>
                </>
              )}
            </button>
          </div>

          {/* Alt Məlumat Qutusu */}
          <div className="p-5 rounded-2xl bg-cream-dark/70 border border-border-soft space-y-3 text-xs text-forest/85">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-terracotta shrink-0" />
              <span>
                Sifariş zamanı çatdırılma tarixini, saat aralığını və pulsuz təbrik kartı mətnini növbəti addımda qeyd edə bilərsiniz.
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-terracotta shrink-0" />
              <span>
                Çatdırılmadan əvvəl hazır buketin real fotosu WhatsApp vasitəsilə sizə göndərilir.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}