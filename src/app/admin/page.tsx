import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import OrdersDashboard from '@/components/admin/OrdersDashboard';
import { Order } from '@/types/database';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          Canlı İdarəetmə
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
          Gələn Sifarişlər
        </h1>
      </div>

      <OrdersDashboard initialOrders={(orders as Order[]) || []} />
    </div>
  );
}