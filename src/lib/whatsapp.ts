import { CartItem } from '@/store/useCartStore';
import { formatPrice } from './utils';

interface WhatsAppOrderPayload {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryDate: string;
  deliverySlot: string;
  cardMessage?: string;
  isAnonymous: boolean;
  items: CartItem[];
  totalAmount: number;
}

// Demo üçün mağaza nömrəsi (təqdimatda istənilən nömrə ilə dəyişmək olar)
const SHOP_WHATSAPP_NUMBER = '994500000000';

export function buildWhatsAppOrderUrl(data: WhatsAppOrderPayload): string {
  const itemsText = data.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.title} (${item.selectedSize}) x${item.quantity} — ${formatPrice(
          item.unitPrice * item.quantity
        )}`
    )
    .join('\n');

  const lines = [
    `Salam! Yeni sifariş (#${data.orderCode}):`,
    ``,
    `*Məhsullar:*`,
    itemsText,
    ``,
    `*Ümumi məbləğ:* ${formatPrice(data.totalAmount)}`,
    `*Çatdırılma:* ${data.deliveryDate} | ${data.deliverySlot}`,
    `*Ünvan:* ${data.deliveryAddress}`,
    `*Müştəri:* ${data.customerName} (${data.customerPhone})`,
    data.isAnonymous ? `*Qeyd:* Göndərən anonim qalsın` : '',
    data.cardMessage ? `*Təbrik kartı:* "${data.cardMessage}"` : '',
  ].filter(Boolean);

  const message = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${message}`;
}