'use client';

import { useState, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Order } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import {
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  EyeOff,
  CreditCard,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';

interface OrdersDashboardProps {
  initialOrders: Order[];
}

const STATUS_CONFIG: Record<
  Order['order_status'],
  { label: string; badgeClass: string }
> = {
  preparing: {
    label: 'Hazırlanır',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  courier: {
    label: 'Kuryer yoldadır',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  delivered: {
    label: 'Çatdırıldı',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  cancelled: {
    label: 'Ləğv edildi',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
  },
};

export default function OrdersDashboard({ initialOrders }: OrdersDashboardProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Statistik göstəricilər
  const stats = useMemo(() => {
    const activeCount = orders.filter(
      (o) => o.order_status === 'preparing' || o.order_status === 'courier'
    ).length;
    const deliveredCount = orders.filter(
      (o) => o.order_status === 'delivered'
    ).length;
    const totalRevenue = orders
      .filter((o) => o.order_status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_amount), 0);

    return {
      total: orders.length,
      active: activeCount,
      delivered: deliveredCount,
      revenue: totalRevenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.order_status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (
    orderId: string,
    newStatus: Order['order_status']
  ) => {
    setUpdatingId(orderId);
    const supabase = createClient();

    const { error } = await supabase
      .from('orders')
      .update({ order_status: newStatus })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o))
      );
    }
    setUpdatingId(null);
  };

  const handleTogglePayment = async (order: Order) => {
    setUpdatingId(order.id);
    const nextPayment = order.payment_status === 'paid' ? 'pending' : 'paid';
    const supabase = createClient();

    const { error } = await supabase
      .from('orders')
      .update({ payment_status: nextPayment })
      .eq('id', order.id);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, payment_status: nextPayment } : o
        )
      );
    }
    setUpdatingId(null);
  };

  return (
    <div className="space-y-8">
      {/* 1. Üst Statistika Kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-border-soft shadow-xs">
          <span className="text-xs text-muted block">Ümumi sifariş</span>
          <span className="font-serif text-3xl font-bold text-forest mt-1 block">
            {stats.total}
          </span>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-border-soft shadow-xs">
          <span className="text-xs text-muted block">Aktiv (İcrada)</span>
          <span className="font-serif text-3xl font-bold text-terracotta mt-1 block">
            {stats.active}
          </span>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-border-soft shadow-xs">
          <span className="text-xs text-muted block">Çatdırılmış</span>
          <span className="font-serif text-3xl font-bold text-emerald-700 mt-1 block">
            {stats.delivered}
          </span>
        </div>

        <div className="bg-forest text-cream p-5 sm:p-6 rounded-3xl shadow-sm">
          <span className="text-xs text-cream/70 block">Ümumi dövriyyə</span>
          <span className="font-serif text-3xl font-bold text-gold mt-1 block">
            {formatPrice(stats.revenue)}
          </span>
        </div>
      </div>

      {/* 2. Status Filtrləri */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { key: 'all', label: `Hamısı (${orders.length})` },
          { key: 'preparing', label: 'Hazırlanır' },
          { key: 'courier', label: 'Kuryer yoldadır' },
          { key: 'delivered', label: 'Çatdırıldı' },
          { key: 'cancelled', label: 'Ləğv edildi' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-forest text-cream shadow-xs'
                : 'bg-white hover:bg-cream-dark text-forest border border-border-soft'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Sifariş Siyahısı */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-border-soft p-14 text-center">
          <p className="font-serif text-2xl text-forest mb-1">
            Bu bölmədə sifariş yoxdur
          </p>
          <p className="text-sm text-muted">
            Yeni sifariş daxil olduqda burada avtomatik görünəcək.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const statusInfo = STATUS_CONFIG[order.order_status];
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-border-soft p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow space-y-6"
              >
                {/* Üst Sətir: Kod, Müştəri, Qiymət və Status */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border-soft">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-2xl font-bold text-forest">
                        {order.order_code}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.badgeClass}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-ink">
                      {order.customer_name} •{' '}
                      <a
                        href={`tel:${order.customer_phone}`}
                        className="text-terracotta hover:underline inline-flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {order.customer_phone}
                      </a>
                    </p>
                  </div>

                  {/* Sağ: Məbləğ və Ödəniş Nişanı */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleTogglePayment(order)}
                      title="Ödəniş statusunu dəyişmək üçün klikləyin"
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        order.payment_status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {order.payment_method === 'card_sim' ? (
                        <CreditCard className="w-3.5 h-3.5" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {order.payment_status === 'paid'
                          ? 'Ödənilib'
                          : 'Ödəniş gözləyir'}
                      </span>
                    </button>

                    <span className="text-xl font-bold text-forest">
                      {formatPrice(order.total_amount)}
                    </span>
                  </div>
                </div>

                {/* Orta Bölmə: Məhsullar, Çatdırılma və Təbrik Kartı */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Sifariş Tərkibi */}
                  <div className="lg:col-span-5 space-y-2">
                    <span className="text-[11px] uppercase tracking-wider text-muted font-semibold block">
                      Hazırlanacaq kompozisiya
                    </span>
                    <div className="space-y-2">
                      {order.order_items?.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-2xl bg-cream flex items-center justify-between text-sm"
                        >
                          <div>
                            <span className="font-semibold text-forest">
                              {item.product_title}
                            </span>
                            <span className="block text-xs text-muted">
                              Ölçü: {item.selected_size} × {item.quantity} ədəd
                            </span>
                          </div>
                          <span className="font-semibold text-forest">
                            {formatPrice(item.unit_price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Çatdırılma Vaxtı və Ünvan */}
                  <div className="lg:col-span-4 space-y-2.5 text-sm">
                    <span className="text-[11px] uppercase tracking-wider text-muted font-semibold block">
                      Çatdırılma detalı
                    </span>
                    <div className="p-3.5 rounded-2xl bg-cream/60 border border-border-soft space-y-2">
                      <p className="flex items-center gap-2 text-forest font-medium">
                        <Clock className="w-4 h-4 text-terracotta shrink-0" />
                        <span>
                          {order.delivery_date} | {order.delivery_slot}
                        </span>
                      </p>
                      <p className="flex items-start gap-2 text-muted text-xs leading-relaxed">
                        <MapPin className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                        <span>{order.delivery_address}</span>
                      </p>
                    </div>
                  </div>

                  {/* Təbrik Kartı Mətni */}
                  <div className="lg:col-span-3 space-y-2">
                    <span className="text-[11px] uppercase tracking-wider text-muted font-semibold block">
                      Təbrik kartı
                    </span>
                    {order.card_message ? (
                      <div className="p-3.5 rounded-2xl bg-cream-dark/80 border border-gold/40 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-forest font-medium">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-gold" />
                            Açıqca mətni
                          </span>
                          {order.is_anonymous && (
                            <span className="inline-flex items-center gap-1 text-terracotta">
                              <EyeOff className="w-3 h-3" />
                              Anonim
                            </span>
                          )}
                        </div>
                        <p className="font-serif italic text-sm text-forest leading-snug">
                          “{order.card_message}”
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-cream/40 border border-border-soft text-xs text-muted">
                        Kart mətni qeyd edilməyib
                      </div>
                    )}
                  </div>
                </div>

                {/* Alt Sətir: 1-Klik Status Dəyişmə Düymələri */}
                <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    {isUpdating && <RefreshCw className="w-3.5 h-3.5 animate-spin text-terracotta" />}
                    <span>Sifariş mərhələsini yenilə:</span>
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isUpdating || order.order_status === 'preparing'}
                      onClick={() => handleStatusChange(order.id, 'preparing')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        order.order_status === 'preparing'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-cream hover:bg-amber-50 text-forest border border-border-soft'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Hazırlanır</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || order.order_status === 'courier'}
                      onClick={() => handleStatusChange(order.id, 'courier')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        order.order_status === 'courier'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-cream hover:bg-sky-50 text-forest border border-border-soft'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Kuryer yoldadır</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || order.order_status === 'delivered'}
                      onClick={() => handleStatusChange(order.id, 'delivered')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        order.order_status === 'delivered'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-cream hover:bg-emerald-50 text-forest border border-border-soft'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Çatdırıldı</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || order.order_status === 'cancelled'}
                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        order.order_status === 'cancelled'
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'bg-cream hover:bg-red-50 text-muted hover:text-red-600 border border-border-soft'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Ləğv et</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}