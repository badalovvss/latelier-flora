import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ProductsManager from '@/components/admin/ProductsManager';
import { Category, Product } from '@/types/database';

export const revalidate = 0;

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select('*, categories(name, slug)')
      .order('created_at', { ascending: false }),
    supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          Kataloq İdarəetməsi
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
          Məhsullar və Stok Nəzarəti
        </h1>
      </div>

      <ProductsManager
        initialProducts={(products as Product[]) || []}
        categories={(categories as Category[]) || []}
      />
    </div>
  );
}