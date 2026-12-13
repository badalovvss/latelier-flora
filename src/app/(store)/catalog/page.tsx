import { createClient } from '@/lib/supabase/server';
import CatalogFilter from '@/components/store/CatalogFilter';
import { Category, Product } from '@/types/database';

export const revalidate = 0;

interface CatalogPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select('*, categories(name, slug)')
      .order('created_at', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Səhifə Başlığı */}
      <div className="max-w-2xl mb-10">
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          Bütün Kolleksiya
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest mt-2">
          Zövqlə hazırlanmış buketlər və hədiyyələr
        </h1>
        <p className="text-sm sm:text-base text-muted mt-3 leading-relaxed">
          Hər bir kompozisiyanı Standart, Premium və ya VIP ölçüdə sifariş edə, üzərinə fərdi təbrik kartı əlavə edə bilərsiniz.
        </p>
      </div>

      <CatalogFilter
        products={(products as Product[]) || []}
        categories={(categories as Category[]) || []}
        initialCategory={params.category || 'all'}
      />
    </div>
  );
}