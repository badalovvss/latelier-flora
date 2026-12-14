'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ShoppingBag,
  Check,
  Ruler,
  Weight,
  Layers,
  Search,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/lib/utils';
import { Product } from '@/types/database';
import {
  BespokeOptionRow,
  resolveBespokeCatalog,
} from '@/types/bespoke';

interface BespokeBouquetBuilderProps {
  baseProductId?: string;
  products?: Product[];
  bespokeOptions?: BespokeOptionRow[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export default function BespokeBouquetBuilder({
  baseProductId = '00000000-0000-0000-0000-000000000001',
  products = [],
  bespokeOptions = [],
}: BespokeBouquetBuilderProps) {
  const { flowers, tiers, packaging, ribbons } = useMemo(
    () => resolveBespokeCatalog(bespokeOptions, products),
    [bespokeOptions, products]
  );

  const [selectedTierId, setSelectedTierId] = useState<string>(
    tiers[1]?.id || tiers[0]?.id || ''
  );
  const [selectedFlowerId, setSelectedFlowerId] = useState<string>(
    flowers[0]?.id || ''
  );
  const [selectedPackagingId, setSelectedPackagingId] = useState<string>(
    packaging[0]?.id || ''
  );
  const [selectedRibbonId, setSelectedRibbonId] = useState<string>(
    ribbons[1]?.id || ribbons[0]?.id || ''
  );
  const [flowerSearch, setFlowerSearch] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  const selectedTier =
    tiers.find((t) => t.id === selectedTierId) || tiers[0];
  const selectedRose =
    flowers.find((f) => f.id === selectedFlowerId) || flowers[0];
  const selectedPackaging =
    packaging.find((p) => p.id === selectedPackagingId) || packaging[0];
  const selectedRibbon =
    ribbons.find((r) => r.id === selectedRibbonId) || ribbons[0];

  const filteredFlowers = useMemo(() => {
    const q = flowerSearch.trim().toLowerCase();
    if (!q) return flowers;
    return flowers.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.origin.toLowerCase().includes(q)
    );
  }, [flowers, flowerSearch]);

  const totalPrice =
    (selectedTier?.basePrice || 0) +
    (selectedRose?.priceAdd || 0) +
    (selectedPackaging?.priceAdd || 0);

  const proceduralRoses = useMemo(() => {
    const count = selectedTier?.roseDots || 34;
    const goldenAngle = 2.39996323;
    return Array.from({ length: count }, (_, i) => {
      const ratio = i / count;
      const angle = i * goldenAngle;
      const cx = round2(Math.sqrt(ratio) * 56 * Math.cos(angle));
      const cy = round2(Math.sqrt(ratio) * 34 * Math.sin(angle) - 14);
      const r = round2(6.2 - ratio * 1.4);
      return {
        id: i,
        cx,
        cy,
        r,
        hlCx: round2(cx - 1.2),
        hlCy: round2(cy - 1.2),
        hlR: round2(r * 0.36),
        isHighlight: i % 3 === 0,
      };
    });
  }, [selectedTier?.roseDots]);

  const handleAddCustomBouquet = () => {
    if (!selectedTier || !selectedRose || !selectedPackaging || !selectedRibbon) {
      return;
    }

    const resolvedProductId = selectedRose.id.startsWith('cat-')
      ? selectedRose.id.replace('cat-', '')
      : baseProductId;

    addItem({
      productId: resolvedProductId,
      title: `Fərdi Buket: ${selectedTier.count} ${selectedRose.name}`,
      slug: 'catalog',
      imageUrl: selectedRose.imageUrl,
      selectedSize: `${selectedRose.name} • ${selectedPackaging.name} • ${selectedRibbon.name} lent`,
      unitPrice: totalPrice,
      quantity: 1,
    });

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  if (!selectedTier || !selectedRose || !selectedPackaging || !selectedRibbon) {
    return null;
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="rounded-[2rem] sm:rounded-[2.5rem] bg-white border border-border-soft p-5 sm:p-10 lg:p-12 shadow-[0_24px_70px_-24px_rgba(9,9,11,0.14)]">
        {/* Başlıq */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-border-soft">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-muted font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Bespoke Atelier Configurator • {flowers.length} Stok Çeşidi</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink mt-1.5">
              Öz buketinizi canlı dizayn edin
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-muted max-w-md leading-relaxed">
            Atelyemizdə hazırda stokda olan {flowers.length} fərqli çiçək növündən
            istədiyinizi seçin və buketin 170 sm insan boyuna nisbətən real
            miqyasını sağda görün.
          </p>
        </div>

        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* SOL PANEL: Dinamik 4 Addımlı Konfiqurator */}
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* 1. Gül Sayı */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">
                    1. Çiçək Sayı ({tiers.length} ölçü seçimi)
                  </label>
                  <span className="text-xs font-semibold text-[#09090B]">
                    {selectedTier.tierName}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {tiers.map((tier) => {
                    const active = tier.id === selectedTier.id;
                    return (
                      <motion.button
                        key={tier.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`relative p-3.5 rounded-2xl border text-left transition-colors cursor-pointer overflow-hidden ${
                          active
                            ? 'border-[#09090B] text-white shadow-md'
                            : 'border-border-soft bg-[#FAFAFA] hover:bg-white text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="bespoke-tier-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 bg-[#09090B]"
                          />
                        )}
                        <div className="relative z-10">
                          <p className="font-serif text-lg font-bold leading-none">
                            {tier.label}
                          </p>
                          <p
                            className={`text-[11px] mt-1.5 font-medium ${
                              active ? 'text-[#A1A1AA]' : 'text-muted'
                            }`}
                          >
                            {formatPrice(tier.basePrice)}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Stokdakı Bütün Çiçək Növləri */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">
                    2. Stokdakı Çiçək Növləri ({flowers.length})
                  </label>

                  {flowers.length > 4 && (
                    <div className="relative w-full sm:w-48">
                      <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={flowerSearch}
                        onChange={(e) => setFlowerSearch(e.target.value)}
                        placeholder="Gül axtar..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#FAFAFA] border border-border-soft focus:border-[#09090B] text-xs text-ink outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[250px] overflow-y-auto pr-1">
                  {filteredFlowers.map((rose) => {
                    const active = rose.id === selectedRose.id;
                    return (
                      <motion.button
                        key={rose.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedFlowerId(rose.id)}
                        className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#09090B] text-white border-[#09090B] shadow-md'
                            : 'bg-[#FAFAFA] hover:bg-white text-ink border-border-soft'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-black/15 shrink-0">
                            <Image
                              src={rose.imageUrl}
                              alt={rose.name}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                            <span
                              style={{ backgroundColor: rose.swatch }}
                              className="absolute bottom-0 right-0 w-3 h-3 rounded-full border border-white"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate">
                              {rose.name}
                            </p>
                            <p
                              className={`text-[10px] truncate ${
                                active ? 'text-[#A1A1AA]' : 'text-muted'
                              }`}
                            >
                              {rose.origin} • Stokda
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-semibold shrink-0 ml-2 ${
                            active ? 'text-white' : 'text-muted'
                          }`}
                        >
                          {rose.priceAdd === 0 ? 'Daxildir' : `+${rose.priceAdd} ₼`}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Qablaşdırma Memarlığı */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted block">
                  3. Qablaşdırma Memarlığı
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {packaging.map((pkg) => {
                    const active = pkg.id === selectedPackaging.id;
                    return (
                      <motion.button
                        key={pkg.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedPackagingId(pkg.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#09090B] text-white border-[#09090B] shadow-md'
                            : 'bg-[#FAFAFA] hover:bg-white text-ink border-border-soft'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-semibold">
                            {pkg.name}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              active ? 'text-white' : 'text-muted'
                            }`}
                          >
                            {pkg.priceAdd === 0 ? 'Daxildir' : `+${pkg.priceAdd} ₼`}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-1 ${
                            active ? 'text-[#A1A1AA]' : 'text-muted'
                          }`}
                        >
                          {pkg.desc}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Saten Lent Rəngi */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted block">
                  4. Atelye Saten Lent
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {ribbons.map((rib) => {
                    const active = rib.id === selectedRibbon.id;
                    return (
                      <motion.button
                        key={rib.id}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedRibbonId(rib.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#09090B] text-white border-[#09090B]'
                            : 'bg-[#FAFAFA] hover:bg-white text-ink border-border-soft'
                        }`}
                      >
                        <span
                          style={{
                            backgroundColor: rib.hex,
                            borderColor: rib.border,
                          }}
                          className="w-3.5 h-3.5 rounded-full border"
                        />
                        <span>{rib.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Yekun Qiymət və Səbətə Əlavə Et */}
            <div className="pt-5 border-t border-border-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted block">
                  Kompozisiya dəyəri
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={totalPrice}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="font-serif text-3xl font-bold text-[#09090B]"
                  >
                    {formatPrice(totalPrice)}
                  </motion.span>
                </AnimatePresence>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAddCustomBouquet}
                className="btn-luxury inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs sm:text-sm font-semibold shadow-lg cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Səbətə əlavə edildi</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Fərdi buketi səbətə at</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* SAĞ PANEL: Real İnsan Boyuna Nisbətən Canlı Ölçü Müqayisəsi */}
          <div className="lg:col-span-6 rounded-[1.75rem] sm:rounded-[2rem] bg-[#09090B] text-white border border-white/10 p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden min-h-[460px] sm:min-h-[520px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            {/* Yuxarı Ölçü və Seçilmiş Gül Kartı */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/25">
                  <Image
                    src={selectedRose.imageUrl}
                    alt={selectedRose.name}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-white block leading-tight">
                    {selectedRose.name}
                  </span>
                  <span className="text-[10px] text-[#A1A1AA]">
                    Miqyas: 170 sm
                  </span>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[11px] font-semibold text-white">
                Ø {selectedTier.diameterCm} sm • H {selectedTier.heightCm} sm
              </span>
            </div>

            {/* Mərkəzi Miqyas Səhnəsi */}
            <div className="relative z-10 flex-1 flex items-end justify-center pt-6 pb-2">
              <div className="relative w-full max-w-[380px] h-[300px] sm:h-[330px] flex items-end justify-between px-3 sm:px-6">
                <div className="h-full flex flex-col justify-between text-[10px] font-mono text-[#71717A] pr-2 border-r border-white/15 select-none">
                  <span>170 sm —</span>
                  <span>130 sm —</span>
                  <span>85 sm —</span>
                  <span>40 sm —</span>
                  <span>0 sm —</span>
                </div>

                {/* 170 sm İnsan Silueti */}
                <div className="relative h-full flex flex-col items-center justify-end">
                  <svg
                    viewBox="0 0 110 280"
                    className="h-[275px] sm:h-[305px] w-auto text-white/25"
                    fill="none"
                  >
                    <circle
                      cx="55"
                      cy="26"
                      r="17"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="rgba(255,255,255,0.04)"
                    />
                    <path
                      d="M47 44 L47 54 C30 56 22 68 20 92 L15 152 C14 158 22 160 25 153 L33 102 L36 164 L32 268 C32 273 42 273 43 268 L53 182 L57 182 L67 268 C68 273 78 273 78 268 L74 164 L77 102 L85 153 C88 160 96 158 95 152 L90 92 C88 68 80 56 63 54 L63 44"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="rgba(255,255,255,0.03)"
                    />
                  </svg>
                  <span className="text-[10px] text-[#71717A] mt-1">170 sm</span>
                </div>

                {/* Canlı Böyüyən Lüks Buket */}
                <div className="relative h-full flex flex-col items-center justify-end pb-4">
                  <motion.div
                    animate={{ scale: selectedTier.visualScale }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    style={{ transformOrigin: 'bottom center' }}
                    className="relative flex flex-col items-center"
                  >
                    <div className="mb-2 flex items-center gap-1.5 text-[10px] font-mono text-white/80">
                      <span>◄</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/10">
                        {selectedTier.diameterCm} sm
                      </span>
                      <span>►</span>
                    </div>

                    <svg
                      viewBox="-80 -65 160 195"
                      className="w-[150px] sm:w-[175px] h-auto overflow-visible drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
                    >
                      <ellipse
                        cx="0"
                        cy="-12"
                        rx="64"
                        ry="40"
                        fill={selectedRose.petalFill}
                        opacity="0.45"
                      />
                      {proceduralRoses.map((rose) => (
                        <g key={rose.id}>
                          <circle
                            cx={rose.cx}
                            cy={rose.cy}
                            r={rose.r}
                            fill={
                              rose.isHighlight
                                ? selectedRose.petalHighlight
                                : selectedRose.petalFill
                            }
                            stroke="#09090B"
                            strokeWidth="0.9"
                          />
                          <circle
                            cx={rose.hlCx}
                            cy={rose.hlCy}
                            r={rose.hlR}
                            fill="rgba(255,255,255,0.22)"
                          />
                        </g>
                      ))}

                      {selectedPackaging.boxStyle === 'couture-wrap' ? (
                        <g>
                          <path
                            d="M-64 -4 L-14 68 L-34 118 L34 118 L14 68 L64 -4 Q0 18 -64 -4 Z"
                            fill="#18181B"
                            stroke="rgba(255,255,255,0.35)"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M-42 6 L-8 68 L-18 118 M42 6 L8 68 L18 118"
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth="1"
                            fill="none"
                          />
                          <rect
                            x="-16"
                            y="63"
                            width="32"
                            height="8"
                            rx="4"
                            fill={selectedRibbon.hex}
                            stroke={selectedRibbon.border}
                            strokeWidth="1"
                          />
                          <path
                            d="M-6 71 L-22 108 M6 71 L22 108"
                            stroke={selectedRibbon.hex}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                        </g>
                      ) : (
                        <g>
                          <rect
                            x="-48"
                            y="12"
                            width="96"
                            height="106"
                            rx="8"
                            fill="#121215"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="1.5"
                          />
                          <rect
                            x="-51"
                            y="10"
                            width="102"
                            height="14"
                            rx="4"
                            fill="#18181B"
                            stroke="rgba(255,255,255,0.35)"
                            strokeWidth="1.2"
                          />
                          <rect
                            x="-48"
                            y="52"
                            width="96"
                            height="10"
                            fill={selectedRibbon.hex}
                          />
                          <circle
                            cx="0"
                            cy="57"
                            r="8"
                            fill={selectedRibbon.hex}
                            stroke={selectedRibbon.border}
                            strokeWidth="1.2"
                          />
                        </g>
                      )}
                    </svg>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Aşağı Texniki Məlumat Kartları */}
            <div className="relative z-10 pt-4 border-t border-white/10 grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-2xl bg-white/[0.05] border border-white/10">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#A1A1AA]">
                  <Ruler className="w-3 h-3" />
                  <span>Diametr</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                  {selectedTier.diameterCm} sm
                </p>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/[0.05] border border-white/10">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#A1A1AA]">
                  <Weight className="w-3 h-3" />
                  <span>Təxmini çəki</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                  {selectedTier.weightKg}
                </p>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/[0.05] border border-white/10">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#A1A1AA]">
                  <Layers className="w-3 h-3" />
                  <span>Qablaşdırma</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5 line-clamp-1">
                  {selectedPackaging.name}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}