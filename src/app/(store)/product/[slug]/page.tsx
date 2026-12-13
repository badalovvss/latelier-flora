import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ProductDetailClient from '@/components/store/ProductDetailClient';
import ProductCard from '@/components/store/ProductCard';
import { Product } from '@/types/database';

export const revalidate = 0;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('slug', slug)
    .single();

  if (!product) {
    notFound();
  }

  // Oxşar məhsullar (eyni kateqoriyadan və ya digər seçilmişlərdən)
  const { data: relatedProducts } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .neq('id', product.id)
    .eq('in_stock', true)
    .limit(4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-20">
      <ProductDetailClient product={product as Product} />

      {/* Oxşar Kompozisiyalar */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-border-soft">
          <div className="mb-8">
            <span className="text-xs uppercase tracking-[0.22em] text-terracotta font-semibold">
              Tövsiyə Olunanlar
            </span>
            <h2 className="font-serif text-3xl font-semibold text-forest mt-1">
              Digər zərif seçimlər
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {(relatedProducts as Product[]).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}