import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminExecutiveWorkspace from '@/components/admin/AdminExecutiveWorkspace';
import { Order, Product } from '@/types/database';
import { BespokeOptionRow } from '@/types/bespoke';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const [{ data: orders }, { data: bespokeOptions }, { data: products }] =
    await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false }),
      supabase
        .from('bespoke_options')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('products')
        .select('*, categories(name, slug)')
        .order('created_at', { ascending: true }),
    ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          L&apos;Atelier Flora • Sahibkar Paneli
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
          Atelye İdarəetmə Mərkəzi
        </h1>
      </div>

      <AdminExecutiveWorkspace
        initialOrders={(orders as Order[]) || []}
        initialBespokeOptions={(bespokeOptions as BespokeOptionRow[]) || []}
        catalogProducts={(products as Product[]) || []}
      />
    </div>
  );
}