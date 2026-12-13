'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/useCartStore';
import { createClient } from '@/lib/supabase/client';
import { formatPrice, generateOrderCode } from '@/lib/utils';
import { buildWhatsAppOrderUrl } from '@/lib/whatsapp';
import {
  CreditCard,
  MessageCircle,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Lock,
  EyeOff,
  ShoppingBag,
} from 'lucide-react';

const DELIVERY_SLOTS = [
  '10:00 – 13:00',
  '13:00 – 16:00',
  '16:00 – 19:00',
  '19:00 – 22:00',
];

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  // Form sahələri
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[1]);
  const [cardMessage, setCardMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Ödəniş seçimi
  const [paymentMethod, setPaymentMethod] = useState<'card_sim' | 'whatsapp'>('card_sim');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Göndərmə və Uğur statusu
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedOrder, setCompletedOrder] = useState<{
    orderCode: string;
    paymentMethod: 'card_sim' | 'whatsapp';
    whatsappUrl?: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    const today = new Date().toISOString().split('T')[0];
    setDeliveryDate(today);
  }, []);

  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleCvcChange = (value: string) => {
    setCardCvc(value.replace(/\D/g, '').slice(0, 3));
  };

  if (!mounted) return null;

  const totalAmount = getTotalPrice();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Zəhmət olmasa ad, telefon və çatdırılma ünvanını doldurun.');
      return;
    }

    if (paymentMethod === 'card_sim') {
      if (cardNumber.replace(/\s/g, '').length < 16 || cardExpiry.length < 5 || cardCvc.length < 3) {
        setErrorMsg('Zəhmət olmasa kart məlumatlarını tam daxil edin.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const orderCode = generateOrderCode();
      const isCardPaid = paymentMethod === 'card_sim';

      // 1. Sifarişi orders cədvəlinə əlavə edək
      const { data: createdOrder, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_code: orderCode,
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          delivery_address: deliveryAddress.trim(),
          delivery_date: deliveryDate,
          delivery_slot: deliverySlot,
          card_message: cardMessage.trim() || null,
          is_anonymous: isAnonymous,
          payment_method: paymentMethod,
          payment_status: isCardPaid ? 'paid' : 'pending',
          order_status: 'preparing',
          total_amount: totalAmount,
        })
        .select()
        .single();

      if (orderError || !createdOrder) {
        throw new Error(orderError?.message || 'Sifariş yaradılarkən xəta baş verdi.');
      }

      // 2. Sifarişin tərkibini order_items cədvəlinə yazaq
      const orderItemsPayload = items.map((item) => ({
        order_id: createdOrder.id,
        product_id: item.productId,
        product_title: item.title,
        selected_size: item.selectedSize,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      // 3. WhatsApp seçilibsə hazır linki formalaşdıraq
      let waUrl: string | undefined;
      if (paymentMethod === 'whatsapp') {
        waUrl = buildWhatsAppOrderUrl({
          orderCode,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          deliveryDate,
          deliverySlot,
          cardMessage: cardMessage.trim(),
          isAnonymous,
          items,
          totalAmount,
        });
        window.open(waUrl, '_blank');
      }

      clearCart();
      setCompletedOrder({
        orderCode,
        paymentMethod,
        whatsappUrl: waUrl,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Sifariş zamanı gözlənilməz xəta baş verdi.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // UĞURLU SİFARİŞ EKRANI
  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-white rounded-[2rem] border border-border-soft p-8 sm:p-12 text-center shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-full bg-forest text-gold flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
              Sifariş Qəbul Edildi
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Təşəkkür edirik, {customerName}!
            </h1>
            <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
              Floristlərimiz kompozisiyanızı hazırlamağa başlayır. Sifarişinizin statusunu istənilən vaxt aşağıdakı kodla izləyə bilərsiniz.
            </p>
          </div>

          {/* Sifariş Kodu Qutusu */}
          <div className="p-6 rounded-2xl bg-cream border border-border-soft max-w-sm mx-auto">
            <span className="text-xs text-muted block mb-1">Sifariş izləmə kodunuz</span>
            <span className="font-serif text-3xl font-bold tracking-wider text-forest">
              {completedOrder.orderCode}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href={`/track?code=${completedOrder.orderCode}`}
              className="btn-luxury w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-forest hover:bg-forest-light text-cream px-7 py-3.5 rounded-full text-sm font-medium shadow-md"
            >
              <span>Sifarişi canlı izlə</span>
              <ArrowRight className="w-4 h-4 text-gold" />
            </Link>

            {completedOrder.whatsappUrl && (
              <a
                href={completedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white px-7 py-3.5 rounded-full text-sm font-medium transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp-da aç</span>
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // BOŞ SƏBƏT HALINDA
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-cream-dark flex items-center justify-center mx-auto">
          <ShoppingBag className="w-7 h-7 text-muted" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-forest">
          Səbətiniz hazırda boşdur
        </h1>
        <p className="text-sm text-muted">
          Sifarişi rəsmiləşdirmək üçün əvvəlcə kolleksiyamızdan buket və ya hədiyyə seçin.
        </p>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 bg-forest text-cream px-7 py-3.5 rounded-full text-sm font-medium hover:bg-forest-light transition-colors"
        >
          <span>Kolleksiyaya keç</span>
          <ArrowRight className="w-4 h-4 text-gold" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10">
        <span className="text-xs uppercase tracking-[0.24em] text-terracotta font-semibold">
          Sürətli Sifariş
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest mt-1">
          Çatdırılma və Təbrik Kartı
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* SOL TƏRƏF: MƏLUMATLAR VƏ KART */}
        <div className="lg:col-span-7 space-y-8">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          {/* 1. Əlaqə və Ünvan */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border-soft shadow-xs space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              1. Alıcı və Çatdırılma Ünvanı
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-forest mb-1.5">
                  Ad və Soyadınız *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Məs: Aysel Məmmədova"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-forest mb-1.5">
                  Əlaqə nömrəsi *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+994 (50) 000-00-00"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-forest mb-1.5">
                Bakı daxili dəqiq çatdırılma ünvanı *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Küçə, bina, mənzil və ya ofis adı..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            {/* Tarix və Saat Aralığı */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-forest mb-1.5">
                  Çatdırılma tarixi
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-forest mb-1.5">
                  Saat aralığı
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Təbrik Kartı və Canlı Önizləmə */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border-soft shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                2. Özəl Təbrik Kartı (Pulsuz)
              </h2>
              <Sparkles className="w-5 h-5 text-gold" />
            </div>

            <div>
              <textarea
                rows={3}
                maxLength={220}
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder="Kartın üzərinə yazılacaq ürək sözlərinizi buraya qeyd edin..."
                className="w-full p-4 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
              />
              <div className="flex items-center justify-between mt-2">
                <label className="inline-flex items-center gap-2 text-xs text-forest cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-border-soft text-forest focus:ring-forest"
                  />
                  <EyeOff className="w-3.5 h-3.5 text-terracotta" />
                  <span>Göndərənin adı gizli qalsın (Anonim)</span>
                </label>
                <span className="text-[11px] text-muted">{cardMessage.length}/220</span>
              </div>
            </div>

            {/* Canlı Açıqca Önizləməsi */}
            <div className="p-6 rounded-2xl bg-cream-dark/70 border border-gold/40 relative overflow-hidden">
              <span className="text-[10px] uppercase tracking-[0.25em] text-muted block mb-3">
                Açıqca Önizləməsi
              </span>
              <p className="font-serif italic text-xl text-forest min-h-[56px] leading-relaxed">
                {cardMessage.trim()
                  ? `“${cardMessage.trim()}”`
                  : '“Sənin üçün ən zərif çiçəklərlə...”'}
              </p>
              <div className="mt-4 pt-3 border-t border-border-soft flex items-center justify-between text-xs text-muted">
                <span>L&apos;Atelier Flora</span>
                <span className="font-medium text-forest">
                  {isAnonymous
                    ? 'Gizli pərəstişkarınızdan'
                    : customerName.trim() || 'Sizin adınız'}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Ödəniş Üsulu */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border-soft shadow-xs space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              3. Ödəniş Üsulu
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('card_sim')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentMethod === 'card_sim'
                    ? 'bg-forest text-cream border-forest shadow-md'
                    : 'bg-cream hover:bg-cream-dark text-forest border-border-soft'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <CreditCard className="w-5 h-5 text-gold" />
                  <span className="text-[11px] uppercase tracking-wider opacity-75">
                    Onlayn
                  </span>
                </div>
                <p className="font-semibold text-sm">Bank kartı ilə ödəniş</p>
                <p
                  className={`text-xs mt-0.5 ${
                    paymentMethod === 'card_sim' ? 'text-cream/75' : 'text-muted'
                  }`}
                >
                  Visa / Mastercard ilə dərhal təsdiq
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('whatsapp')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentMethod === 'whatsapp'
                    ? 'bg-forest text-cream border-forest shadow-md'
                    : 'bg-cream hover:bg-cream-dark text-forest border-border-soft'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <MessageCircle className="w-5 h-5 text-[#25D366]" />
                  <span className="text-[11px] uppercase tracking-wider opacity-75">
                    Menecerlə
                  </span>
                </div>
                <p className="font-semibold text-sm">WhatsApp ilə sifariş</p>
                <p
                  className={`text-xs mt-0.5 ${
                    paymentMethod === 'whatsapp' ? 'text-cream/75' : 'text-muted'
                  }`}
                >
                  Sifariş detalı birbaşa WhatsApp-a ötürülür
                </p>
              </button>
            </div>

            {/* Kart Simulyasiyası Sahələri */}
            {paymentMethod === 'card_sim' && (
              <div className="p-5 rounded-2xl bg-cream border border-border-soft space-y-4">
                <div>
                  <label className="block text-xs font-medium text-forest mb-1">
                    Kart nömrəsi
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    placeholder="4169 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-border-soft text-sm font-mono focus:outline-none focus:border-forest"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-forest mb-1">
                      Bitmə tarixi
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      placeholder="AA/İİ"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-border-soft text-sm font-mono focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-forest mb-1">
                      CVC / CVV
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={3}
                      placeholder="000"
                      value={cardCvc}
                      onChange={(e) => handleCvcChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-border-soft text-sm font-mono focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-muted">
                  <Lock className="w-3.5 h-3.5 text-forest" />
                  <span>256-bit SSL şifrələmə ilə qorunan təhlükəsiz ödəniş</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SAĞ TƏRƏF: SİFARİŞ XÜLASƏSİ */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border-soft shadow-md space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Sifariş Tərkibi
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-3.5">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-cream-dark shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base font-semibold text-forest truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted">
                      {item.selectedSize} × {item.quantity} ədəd
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-forest">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-border-soft space-y-2.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Məhsullar</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Kuryer çatdırılması</span>
                <span className="text-forest font-medium">Pulsuz</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Özəl təbrik kartı</span>
                <span className="text-forest font-medium">Hədiyyə</span>
              </div>
              <div className="pt-3 border-t border-border-soft flex items-center justify-between">
                <span className="font-serif text-xl font-semibold text-forest">
                  Yekun məbləğ
                </span>
                <span className="text-2xl font-bold text-forest">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-luxury w-full py-4 px-6 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-medium text-sm sm:text-base shadow-lg transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? 'Sifariş rəsmiləşdirilir...'
                : paymentMethod === 'card_sim'
                ? `Ödənişi təsdiqlə — ${formatPrice(totalAmount)}`
                : 'WhatsApp ilə sifarişi göndər'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}