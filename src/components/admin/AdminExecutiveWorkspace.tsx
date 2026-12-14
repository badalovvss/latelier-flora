'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  ClipboardList,
  SlidersHorizontal,
  ImageIcon,
} from 'lucide-react';
import OrdersDashboard from '@/components/admin/OrdersDashboard';
import BespokeStudioAdmin from '@/components/admin/BespokeStudioAdmin';
import MediaLibraryAdmin from '@/components/admin/MediaLibraryAdmin';
import { Order, Product } from '@/types/database';
import { BespokeOptionRow } from '@/types/bespoke';
import { formatPrice } from '@/lib/utils';

interface AdminExecutiveWorkspaceProps {
  initialOrders: Order[];
  initialBespokeOptions: BespokeOptionRow[];
  catalogProducts: Product[];
}

export default function AdminExecutiveWorkspace({
  initialOrders,
  initialBespokeOptions,
  catalogProducts,
}: AdminExecutiveWorkspaceProps) {
  const [activeSection, setActiveSection] = useState<'orders' | 'bespoke' | 'media'>('orders');

  const totalRevenue = initialOrders.reduce(
    (sum, ord) => sum + (Number(ord.total_amount) || 0),
    0
  );
  const activeOrdersCount = initialOrders.filter(
    (o) => o.order_status !== 'delivered'
  ).length;
  const paidOrdersCount = initialOrders.filter(
    (o) => o.payment_status === 'paid'
  ).length;
  const activeFlowerVarieties =
    initialBespokeOptions.filter((o) => o.option_type === 'flower' && o.in_stock)
      .length || catalogProducts.length;

  return (
    <div className="space-y-8">
      {/* 1. Sahibkar Üçün 4 Canlı KPI Statistik Kartı */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 sm:p-6 rounded-3xl bg-[#09090B] text-white border border-white/10 shadow-md">
          <div className="flex items-center justify-between text-[#A1A1AA] text-xs">
            <span>Ümumi Sifariş Dövriyyəsi</span>
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <p className="font-serif text-3xl font-bold mt-2">
            {formatPrice(totalRevenue)}
          </p>
          <p className="text-[11px] text-[#A1A1AA] mt-1">
            Cəmi {initialOrders.length} sifariş üzrə
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-border-soft shadow-2xs">
          <div className="flex items-center justify-between text-muted text-xs">
            <span>İcrada Olan Sifarişlər</span>
            <ShoppingBag className="w-4 h-4 text-[#09090B]" />
          </div>
          <p className="font-serif text-3xl font-bold text-ink mt-2">
            {activeOrdersCount}
          </p>
          <p className="text-[11px] text-muted mt-1">
            Hazırlanır və ya kuryerdədir
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-border-soft shadow-2xs">
          <div className="flex items-center justify-between text-muted text-xs">
            <span>Onlayn Ödənilmiş</span>
            <CheckCircle2 className="w-4 h-4 text-[#09090B]" />
          </div>
          <p className="font-serif text-3xl font-bold text-ink mt-2">
            {paidOrdersCount}
          </p>
          <p className="text-[11px] text-muted mt-1">
            Kart ilə dərhal təsdiqlənən
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-border-soft shadow-2xs">
          <div className="flex items-center justify-between text-muted text-xs">
            <span>Stokdakı Buket Çeşidləri</span>
            <Sparkles className="w-4 h-4 text-[#09090B]" />
          </div>
          <p className="font-serif text-3xl font-bold text-ink mt-2">
            {activeFlowerVarieties} növ
          </p>
          <p className="text-[11px] text-muted mt-1">
            Fərdi buket studiyasında aktiv
          </p>
        </div>
      </div>

      {/* 2. Bölmə Keçidləri və Vitrinə Baxış */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-border-soft">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveSection('orders')}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeSection === 'orders'
                ? 'bg-[#09090B] text-white shadow-sm'
                : 'bg-white text-ink border border-border-soft hover:bg-cream'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Gələn Sifarişlər ({initialOrders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('bespoke')}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeSection === 'bespoke'
                ? 'bg-[#09090B] text-white shadow-sm'
                : 'bg-white text-ink border border-border-soft hover:bg-cream'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Fərdi Buket &amp; Stok</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('media')}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeSection === 'media'
                ? 'bg-[#09090B] text-white shadow-sm'
                : 'bg-white text-ink border border-border-soft hover:bg-cream'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Şəkil Yüklə &amp; Vitrin</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-ink hover:text-muted transition-colors"
          >
            Məhsul Kataloqu →
          </Link>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-muted transition-colors"
          >
            <span>Canlı vitrini aç</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 3. Aktiv Bölmə */}
      {activeSection === 'orders' && (
        <OrdersDashboard initialOrders={initialOrders} />
      )}
      {activeSection === 'bespoke' && (
        <BespokeStudioAdmin
          initialOptions={initialBespokeOptions}
          catalogProducts={catalogProducts}
        />
      )}
      {activeSection === 'media' && <MediaLibraryAdmin />}
    </div>
  );
}