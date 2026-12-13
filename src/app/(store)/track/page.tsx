'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Order } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  XCircle,
} from 'lucide-react';

const STATUS_STEPS = [
  {
    key: 'preparing',
    label: 'Hazırlanır',
    desc: 'Floristlərimiz təzə çiçəklərdən buketinizi yığır',
    icon: Package,
  },
  {
    key: 'courier',
    label: 'Kuryer yoldadır',
    desc: 'Kompozisiya xüsusi qoruyucu qutuda ünvana çatdırılır',
    icon: Truck,
  },
  {
    key: 'delivered',
    label: 'Çatdırıldı',
    desc: 'Sifarişiniz ünvana təhvil verildi',
    icon: CheckCircle2,
  },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFoundError, setNotFoundError] = useState(false);

  const fetchOrder = async (codeToSearch: string) => {
    const cleaned = codeToSearch.trim().toUpperCase();
    if (!cleaned) return;

    setLoading(true);
    setNotFoundError(false);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_code', cleaned)
      .single();

    if (error || !data) {
      setOrder(null);
      setNotFoundError(true);
    } else {
      setOrder(data as Order);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (initialCode) {
      fetchOrder(initialCode);
    }
  }, [initialCode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(codeInput);
  };

  const currentStepIndex = order
    ? STATUS_STEPS.findIndex((s) => s.key === order.order_status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Başlıq və Axtarış Formu */}
      <div className="text-center max-w-xl mx-auto space-y-4">
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          Canlı Status
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest">
          Sifarişinizi izləyin
        </h1>
        <p className="text-sm text-muted">
          Sifariş zamanı sizə təqdim olunan izləmə kodunu daxil edin (məsələn: FL-4829).
        </p>

        <form
          onSubmit={handleSearch}
          className="pt-2 flex flex-col sm:flex-row items-stretch gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Sifariş kodu (FL-XXXX)"
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white border border-border-soft text-sm font-medium uppercase tracking-wider text-forest focus:outline-none focus:border-forest shadow-xs"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-luxury px-8 py-3.5 rounded-full bg-forest hover:bg-forest-light text-cream text-sm font-medium shadow-md cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Axtarılır...' : 'Yoxla'}
          </button>
        </form>
      </div>

      {/* Tapılmadı Mesajı */}
      {notFoundError && (
        <div className="bg-white p-8 rounded-3xl border border-border-soft text-center max-w-lg mx-auto space-y-2">
          <XCircle className="w-8 h-8 text-terracotta mx-auto" />
          <h2 className="font-serif text-2xl font-semibold text-forest">
            Sifariş tapılmadı
          </h2>
          <p className="text-sm text-muted">
            Daxil etdiyiniz <span className="font-semibold text-forest">{codeInput}</span> kodunu yoxlayıb yenidən cəhd edin.
          </p>
        </div>
      )}

      {/* Sifariş Məlumat Kartı */}
      {order && (
        <div className="bg-white rounded-[2rem] border border-border-soft shadow-lg overflow-hidden">
          {/* Üst Zolaq */}
          <div className="bg-forest text-cream px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-cream/70 block">Sifariş nömrəsi</span>
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-wider text-gold">
                {order.order_code}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
                  order.payment_status === 'paid'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                }`}
              >
                {order.payment_status === 'paid'
                  ? 'Onlayn ödənilib'
                  : 'WhatsApp təsdiqi gözləyir'}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Status Addımları */}
            {order.order_status === 'cancelled' ? (
              <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                Bu sifariş ləğv edilib. Əlavə məlumat üçün mağaza ilə əlaqə saxlayın.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STATUS_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isCompleted = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div
                      key={step.key}
                      className={`p-5 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-cream border-terracotta shadow-sm'
                          : isCompleted
                          ? 'bg-forest/5 border-forest/30'
                          : 'bg-cream/40 border-border-soft opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isCurrent
                              ? 'bg-terracotta text-white'
                              : isCompleted
                              ? 'bg-forest text-gold'
                              : 'bg-cream-dark text-muted'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        {isCurrent && (
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                            Cari mərhələ
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-forest">
                        {step.label}
                      </h3>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Çatdırılma və Təbrik Kartı Detalları */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border-soft">
              <div className="space-y-3 text-sm">
                <h4 className="font-serif text-lg font-semibold text-forest">
                  Çatdırılma Məlumatları
                </h4>
                <p className="flex items-center gap-2.5 text-muted">
                  <Clock className="w-4 h-4 text-terracotta shrink-0" />
                  <span>
                    {order.delivery_date} | <strong className="text-forest">{order.delivery_slot}</strong>
                  </span>
                </p>
                <p className="flex items-start gap-2.5 text-muted">
                  <MapPin className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                  <span>{order.delivery_address}</span>
                </p>
              </div>

              {order.card_message && (
                <div className="p-5 rounded-2xl bg-cream-dark/70 border border-gold/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                    <Sparkles className="w-3.5 h-3.5 text-gold" />
                    <span>Təbrik Kartı</span>
                  </div>
                  <p className="font-serif italic text-base text-forest">
                    “{order.card_message}”
                  </p>
                  <p className="text-[11px] text-muted">
                    İmza: {order.is_anonymous ? 'Anonim' : order.customer_name}
                  </p>
                </div>
              )}
            </div>

            {/* Sifariş Edilən Məhsullar */}
            {order.order_items && order.order_items.length > 0 && (
              <div className="pt-4 border-t border-border-soft space-y-3">
                <h4 className="font-serif text-lg font-semibold text-forest">
                  Kompozisiyalar
                </h4>
                <div className="divide-y divide-border-soft">
                  {order.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <span className="font-medium text-forest">
                          {item.product_title}
                        </span>
                        <span className="text-xs text-muted ml-2">
                          ({item.selected_size} × {item.quantity})
                        </span>
                      </div>
                      <span className="font-semibold text-forest">
                        {formatPrice(item.unit_price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-border-soft flex items-center justify-between">
                  <span className="font-serif text-lg font-semibold text-forest">
                    Ümumi məbləğ
                  </span>
                  <span className="text-xl font-bold text-forest">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-muted">Yüklənir...</div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}