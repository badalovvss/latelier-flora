import { Product } from '@/types/database';

export type BespokeOptionType = 'flower' | 'tier' | 'packaging' | 'ribbon';

export interface BespokeOptionRow {
  id: string;
  option_type: BespokeOptionType;
  name: string;
  subtitle: string | null;
  price_delta: number;
  color_hex: string | null;
  secondary_hex: string | null;
  image_url: string | null;
  stem_count: number | null;
  diameter_cm: number | null;
  height_cm: number | null;
  weight_kg: string | null;
  in_stock: boolean;
  sort_order: number;
}

export interface FlowerChoice {
  id: string;
  name: string;
  origin: string;
  priceAdd: number;
  swatch: string;
  petalFill: string;
  petalHighlight: string;
  imageUrl: string;
  inStock: boolean;
  source: 'atelier' | 'catalog';
}

export interface StemTierChoice {
  id: string;
  count: number;
  label: string;
  tierName: string;
  basePrice: number;
  diameterCm: number;
  heightCm: number;
  weightKg: string;
  visualScale: number;
  roseDots: number;
  inStock: boolean;
}

export interface PackagingChoice {
  id: string;
  name: string;
  desc: string;
  priceAdd: number;
  boxStyle: 'couture-wrap' | 'velvet-box';
  inStock: boolean;
}

export interface RibbonChoice {
  id: string;
  name: string;
  hex: string;
  border: string;
  inStock: boolean;
}

export const DEFAULT_FLOWERS: FlowerChoice[] = [
  {
    id: 'def-freedom-red',
    name: 'Dərin Bordo Qızılgül',
    origin: 'Ekvador Freedom',
    priceAdd: 0,
    swatch: '#7F1D1D',
    petalFill: '#881337',
    petalHighlight: '#BE123C',
    imageUrl:
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90',
    inStock: true,
    source: 'atelier',
  },
  {
    id: 'def-playa-blanca',
    name: 'Mirvari Ağ Qızılgül',
    origin: 'Playa Blanca',
    priceAdd: 15,
    swatch: '#F4F4F5',
    petalFill: '#E4E4E7',
    petalHighlight: '#FFFFFF',
    imageUrl:
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1000&q=90',
    inStock: true,
    source: 'atelier',
  },
  {
    id: 'def-black-baccara',
    name: 'Obsidian Bordo',
    origin: 'Black Baccara',
    priceAdd: 30,
    swatch: '#18181B',
    petalFill: '#27272A',
    petalHighlight: '#52525B',
    imageUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=90',
    inStock: true,
    source: 'atelier',
  },
  {
    id: 'def-pink-mondial',
    name: 'Pudra Çəhrayı',
    origin: 'Pink Mondial',
    priceAdd: 20,
    swatch: '#E7C6CC',
    petalFill: '#D6A2AD',
    petalHighlight: '#F3D8DD',
    imageUrl:
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=90',
    inStock: true,
    source: 'atelier',
  },
];

export const DEFAULT_TIERS: StemTierChoice[] = [
  {
    id: 'tier-25',
    count: 25,
    label: '25 Ədəd',
    tierName: 'Zərif Klassik',
    basePrice: 115,
    diameterCm: 36,
    heightCm: 55,
    weightKg: '1.8 kq',
    visualScale: 0.56,
    roseDots: 19,
    inStock: true,
  },
  {
    id: 'tier-51',
    count: 51,
    label: '51 Ədəd',
    tierName: 'İmza Atelye',
    basePrice: 195,
    diameterCm: 52,
    heightCm: 65,
    weightKg: '3.4 kq',
    visualScale: 0.74,
    roseDots: 34,
    inStock: true,
  },
  {
    id: 'tier-101',
    count: 101,
    label: '101 Ədəd',
    tierName: 'Kral Buketi',
    basePrice: 360,
    diameterCm: 74,
    heightCm: 75,
    weightKg: '6.5 kq',
    visualScale: 0.92,
    roseDots: 54,
    inStock: true,
  },
  {
    id: 'tier-151',
    count: 151,
    label: '151 Ədəd',
    tierName: 'İmperator VIP',
    basePrice: 520,
    diameterCm: 92,
    heightCm: 85,
    weightKg: '9.6 kq',
    visualScale: 1.08,
    roseDots: 76,
    inStock: true,
  },
];

export const DEFAULT_PACKAGING: PackagingChoice[] = [
  {
    id: 'pkg-couture',
    name: 'Kutyur İpək Kağız',
    desc: 'Çoxqatlı mat qara və gümüşü haşiyə',
    priceAdd: 0,
    boxStyle: 'couture-wrap',
    inStock: true,
  },
  {
    id: 'pkg-velvet',
    name: 'Məxmər Şlyapa Qutusu',
    desc: 'Əl işi silindrik lüks qutu',
    priceAdd: 35,
    boxStyle: 'velvet-box',
    inStock: true,
  },
];

export const DEFAULT_RIBBONS: RibbonChoice[] = [
  { id: 'rib-obsidian', name: 'Obsidian Qara', hex: '#18181B', border: '#52525B', inStock: true },
  { id: 'rib-silver', name: 'Gümüşü Xrom', hex: '#D4D4D8', border: '#FFFFFF', inStock: true },
  { id: 'rib-ivory', name: 'Mirvari Ağ', hex: '#FAFAFA', border: '#A1A1AA', inStock: true },
];

function inferFlowerPalette(title: string): {
  swatch: string;
  petalFill: string;
  petalHighlight: string;
} {
  const lower = title.toLowerCase();
  if (lower.includes('ağ') || lower.includes('white') || lower.includes('mirvari') || lower.includes('orxideya')) {
    return { swatch: '#F4F4F5', petalFill: '#E4E4E7', petalHighlight: '#FFFFFF' };
  }
  if (lower.includes('qara') || lower.includes('noir') || lower.includes('black') || lower.includes('obsidian')) {
    return { swatch: '#18181B', petalFill: '#27272A', petalHighlight: '#52525B' };
  }
  if (lower.includes('çəhrayı') || lower.includes('pink') || lower.includes('pudra') || lower.includes('pion')) {
    return { swatch: '#E7C6CC', petalFill: '#D6A2AD', petalHighlight: '#F3D8DD' };
  }
  if (lower.includes('sarı') || lower.includes('yellow') || lower.includes('günəş')) {
    return { swatch: '#EAB308', petalFill: '#CA8A04', petalHighlight: '#FDE047' };
  }
  if (lower.includes('bənövşə') || lower.includes('lavanda') || lower.includes('purple')) {
    return { swatch: '#7E22CE', petalFill: '#6B21A8', petalHighlight: '#A855F7' };
  }
  return { swatch: '#7F1D1D', petalFill: '#881337', petalHighlight: '#BE123C' };
}

export function resolveBespokeCatalog(
  options: BespokeOptionRow[] = [],
  catalogProducts: Product[] = []
) {
  const dbFlowers = options.filter((o) => o.option_type === 'flower' && o.in_stock);
  const dbTiers = options.filter((o) => o.option_type === 'tier' && o.in_stock);
  const dbPackaging = options.filter((o) => o.option_type === 'packaging' && o.in_stock);
  const dbRibbons = options.filter((o) => o.option_type === 'ribbon' && o.in_stock);

  const atelierFlowers: FlowerChoice[] =
    dbFlowers.length > 0
      ? dbFlowers.map((f) => ({
          id: f.id,
          name: f.name,
          origin: f.subtitle || 'Atelye Seçimi',
          priceAdd: Number(f.price_delta) || 0,
          swatch: f.color_hex || '#7F1D1D',
          petalFill: f.color_hex || '#881337',
          petalHighlight: f.secondary_hex || '#BE123C',
          imageUrl:
            f.image_url ||
            'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90',
          inStock: f.in_stock,
          source: 'atelier',
        }))
      : DEFAULT_FLOWERS;

  const existingNames = new Set(atelierFlowers.map((f) => f.name.toLowerCase().trim()));
  const catalogFlowers: FlowerChoice[] = catalogProducts
    .filter((p) => {
      const prod = p as Product & { in_stock?: boolean; is_available?: boolean };
      const available = prod.in_stock !== false && prod.is_available !== false;
      return available && !existingNames.has(p.title.toLowerCase().trim());
    })
    .map((p) => {
      const prod = p as Product & { base_price?: number; price?: number };
      const rawPrice = Number(prod.base_price ?? prod.price ?? 120);
      const palette = inferFlowerPalette(p.title);
      const priceDiff = Math.max(0, Math.round((rawPrice - 120) * 0.25));
      return {
        id: `cat-${p.id}`,
        name: p.title,
        origin: p.categories?.name || 'Stok Kataloqu',
        priceAdd: priceDiff,
        swatch: palette.swatch,
        petalFill: palette.petalFill,
        petalHighlight: palette.petalHighlight,
        imageUrl:
          p.image_url ||
          'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90',
        inStock: true,
        source: 'catalog',
      };
    });

  const flowers = [...atelierFlowers, ...catalogFlowers];

  const tiers: StemTierChoice[] =
    dbTiers.length > 0
      ? dbTiers
          .map((t) => {
            const count = t.stem_count || 51;
            const scale = Math.min(1.18, Math.max(0.48, 0.44 + (count / 151) * 0.65));
            const dots = Math.min(84, Math.max(14, Math.round(count * 0.54)));
            return {
              id: t.id,
              count,
              label: `${count} Ədəd`,
              tierName: t.name,
              basePrice: Number(t.price_delta) || 150,
              diameterCm: t.diameter_cm || Math.round(28 + count * 0.42),
              heightCm: t.height_cm || Math.round(50 + count * 0.22),
              weightKg: t.weight_kg || `${(count * 0.065).toFixed(1)} kq`,
              visualScale: Math.round(scale * 100) / 100,
              roseDots: dots,
              inStock: t.in_stock,
            };
          })
          .sort((a, b) => a.count - b.count)
      : DEFAULT_TIERS;

  const packaging: PackagingChoice[] =
    dbPackaging.length > 0
      ? dbPackaging.map((p) => ({
          id: p.id,
          name: p.name,
          desc: p.subtitle || 'Lüks atelye qablaşdırması',
          priceAdd: Number(p.price_delta) || 0,
          boxStyle:
            p.name.toLowerCase().includes('qutu') || p.name.toLowerCase().includes('box')
              ? 'velvet-box'
              : 'couture-wrap',
          inStock: p.in_stock,
        }))
      : DEFAULT_PACKAGING;

  const ribbons: RibbonChoice[] =
    dbRibbons.length > 0
      ? dbRibbons.map((r) => ({
          id: r.id,
          name: r.name,
          hex: r.color_hex || '#18181B',
          border: r.secondary_hex || '#FFFFFF',
          inStock: r.in_stock,
        }))
      : DEFAULT_RIBBONS;

  return { flowers, tiers, packaging, ribbons };
}