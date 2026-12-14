'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  RefreshCw,
  Check,
  Flower2,
  Layers,
  Package,
  Palette,
  Edit3,
  X,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Product } from '@/types/database';
import {
  BespokeOptionRow,
  BespokeOptionType,
  DEFAULT_FLOWERS,
  DEFAULT_TIERS,
  DEFAULT_PACKAGING,
  DEFAULT_RIBBONS,
} from '@/types/bespoke';

interface BespokeStudioAdminProps {
  initialOptions: BespokeOptionRow[];
  catalogProducts: Product[];
}

const OPTION_TABS: { id: BespokeOptionType; label: string; icon: typeof Flower2 }[] = [
  { id: 'flower', label: 'Stokdakı Çiçəklər', icon: Flower2 },
  { id: 'tier', label: 'Gül Sayı Paketləri', icon: Layers },
  { id: 'packaging', label: 'Qablaşdırmalar', icon: Package },
  { id: 'ribbon', label: 'Saten Lentlər', icon: Palette },
];

const QUICK_SWATCHES = [
  { label: 'Bordo', primary: '#7F1D1D', secondary: '#BE123C' },
  { label: 'Mirvari Ağ', primary: '#E4E4E7', secondary: '#FFFFFF' },
  { label: 'Obsidian', primary: '#18181B', secondary: '#52525B' },
  { label: 'Pudra', primary: '#D6A2AD', secondary: '#F3D8DD' },
  { label: 'Qızılı', primary: '#CA8A04', secondary: '#FDE047' },
  { label: 'Lavanda', primary: '#6B21A8', secondary: '#A855F7' },
];

export default function BespokeStudioAdmin({
  initialOptions,
  catalogProducts,
}: BespokeStudioAdminProps) {
  const [options, setOptions] = useState<BespokeOptionRow[]>(initialOptions);
  const [activeTab, setActiveTab] = useState<BespokeOptionType>('flower');
  const [busy, setBusy] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [priceDelta, setPriceDelta] = useState('0');
  const [colorHex, setColorHex] = useState('#7F1D1D');
  const [secondaryHex, setSecondaryHex] = useState('#BE123C');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90'
  );
  const [stemCount, setStemCount] = useState('75');
  const [diameterCm, setDiameterCm] = useState('62');
  const [heightCm, setHeightCm] = useState('70');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editPrice, setEditPrice] = useState('0');

  const notify = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(null), 2600);
  };

  const refreshFromDb = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('bespoke_options')
      .select('*')
      .order('sort_order', { ascending: true });
    if (data) setOptions(data as BespokeOptionRow[]);
  };

  const handleSyncCatalogAndDefaults = async () => {
    setBusy(true);
    try {
      const supabase = createClient();
      const existingNames = new Set(options.map((o) => o.name.toLowerCase().trim()));
      const rowsToInsert: Partial<BespokeOptionRow>[] = [];

      if (options.length === 0) {
        DEFAULT_FLOWERS.forEach((f, idx) => {
          rowsToInsert.push({
            option_type: 'flower',
            name: f.name,
            subtitle: f.origin,
            price_delta: f.priceAdd,
            color_hex: f.swatch,
            secondary_hex: f.petalHighlight,
            image_url: f.imageUrl,
            in_stock: true,
            sort_order: idx,
          });
        });

        DEFAULT_TIERS.forEach((t, idx) => {
          rowsToInsert.push({
            option_type: 'tier',
            name: t.tierName,
            subtitle: `${t.count} ədəd`,
            price_delta: t.basePrice,
            stem_count: t.count,
            diameter_cm: t.diameterCm,
            height_cm: t.heightCm,
            weight_kg: t.weightKg,
            in_stock: true,
            sort_order: idx,
          });
        });

        DEFAULT_PACKAGING.forEach((p, idx) => {
          rowsToInsert.push({
            option_type: 'packaging',
            name: p.name,
            subtitle: p.desc,
            price_delta: p.priceAdd,
            in_stock: true,
            sort_order: idx,
          });
        });

        DEFAULT_RIBBONS.forEach((r, idx) => {
          rowsToInsert.push({
            option_type: 'ribbon',
            name: r.name,
            color_hex: r.hex,
            secondary_hex: r.border,
            price_delta: 0,
            in_stock: true,
            sort_order: idx,
          });
        });
      }

      catalogProducts.forEach((prod, idx) => {
        if (!existingNames.has(prod.title.toLowerCase().trim())) {
          const prodWithPrice = prod as Product & { base_price?: number; price?: number };
          const rawPrice = Number(prodWithPrice.base_price ?? prodWithPrice.price ?? 120);

          rowsToInsert.push({
            option_type: 'flower',
            name: prod.title,
            subtitle: prod.categories?.name || 'Kataloq Məhsulu',
            price_delta: Math.max(0, Math.round((rawPrice - 120) * 0.25)),
            color_hex: '#7F1D1D',
            secondary_hex: '#BE123C',
            image_url: prod.image_url,
            in_stock: true,
            sort_order: 20 + idx,
          });
        }
      });

      if (rowsToInsert.length > 0) {
        const { error } = await supabase.from('bespoke_options').insert(rowsToInsert);
        if (error) throw error;
        await refreshFromDb();
        notify(`${rowsToInsert.length} yeni seçim sinxronlaşdırıldı.`);
      } else {
        notify('Bütün kataloq məhsulları artıq sinxronlaşdırılıb.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Xəta baş verdi.';
      notify(`Xəta: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);

    try {
      const supabase = createClient();
      const payload: Partial<BespokeOptionRow> = {
        option_type: activeTab,
        name: name.trim(),
        subtitle: subtitle.trim() || null,
        price_delta: Number(priceDelta) || 0,
        color_hex: colorHex,
        secondary_hex: secondaryHex,
        image_url: activeTab === 'flower' ? imageUrl.trim() || null : null,
        stem_count: activeTab === 'tier' ? Number(stemCount) || 51 : null,
        diameter_cm: activeTab === 'tier' ? Number(diameterCm) || 55 : null,
        height_cm: activeTab === 'tier' ? Number(heightCm) || 65 : null,
        weight_kg:
          activeTab === 'tier'
            ? `${((Number(stemCount) || 51) * 0.065).toFixed(1)} kq`
            : null,
        in_stock: true,
        sort_order: options.length + 1,
      };

      const { error } = await supabase.from('bespoke_options').insert(payload);
      if (error) throw error;

      setName('');
      setSubtitle('');
      setPriceDelta('0');
      await refreshFromDb();
      notify('Yeni seçim əlavə edildi və ana səhifədə aktivdir.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Əlavə edilərkən xəta oldu.';
      notify(`Xəta: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStock = async (item: BespokeOptionRow) => {
    const nextStock = !item.in_stock;
    setOptions((prev) =>
      prev.map((o) => (o.id === item.id ? { ...o, in_stock: nextStock } : o))
    );

    const supabase = createClient();
    await supabase
      .from('bespoke_options')
      .update({ in_stock: nextStock })
      .eq('id', item.id);
    notify(nextStock ? 'Stokda aktiv edildi.' : 'Stokdan çıxarıldı (gizlədildi).');
  };

  const handleSaveEdit = async (id: string) => {
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase
        .from('bespoke_options')
        .update({
          name: editName.trim(),
          subtitle: editSubtitle.trim() || null,
          price_delta: Number(editPrice) || 0,
        })
        .eq('id', id);

      setEditingId(null);
      await refreshFromDb();
      notify('Dəyişiklik yadda saxlanıldı.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setOptions((prev) => prev.filter((o) => o.id !== id));
    const supabase = createClient();
    await supabase.from('bespoke_options').delete().eq('id', id);
    notify('Seçim silindi.');
  };

  const visibleItems = options.filter((o) => o.option_type === activeTab);

  return (
    <div className="rounded-[2rem] bg-white border border-border-soft p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border-soft">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-muted font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#09090B]" />
            <span>Bespoke Configurator İdarəetməsi</span>
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
            Fərdi Buket Seçimləri və Stok Kontrolu
          </h2>
        </div>

        <motion.button
          type="button"
          disabled={busy}
          whileTap={{ scale: 0.95 }}
          onClick={handleSyncCatalogAndDefaults}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
          <span>Kataloqdakı Stok Güllərini Sinxronlaşdır</span>
        </motion.button>
      </div>

      {statusNote && (
        <div className="px-4 py-3 rounded-2xl bg-[#09090B] text-white text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {OPTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const count = options.filter((o) => o.option_type === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#09090B] text-white border-[#09090B]'
                  : 'bg-[#FAFAFA] hover:bg-white text-ink border-border-soft'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-black/5 text-muted'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleCreateOption}
          className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-[#FAFAFA] border border-border-soft space-y-4"
        >
          <h3 className="font-serif text-xl font-semibold text-ink">
            {activeTab === 'flower' && 'Yeni Çiçək Növü Əlavə Et'}
            {activeTab === 'tier' && 'Yeni Gül Sayı Paketi Əlavə Et'}
            {activeTab === 'packaging' && 'Yeni Qablaşdırma Əlavə Et'}
            {activeTab === 'ribbon' && 'Yeni Saten Lent Əlavə Et'}
          </h3>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Adı *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                activeTab === 'flower'
                  ? 'Məs: Hollandiya Ağ Pion'
                  : activeTab === 'tier'
                  ? 'Məs: Grand Royal'
                  : activeTab === 'packaging'
                  ? 'Məs: Kristal Şəffaf Kutyur'
                  : 'Məs: Gümüşü Atlas Lent'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-border-soft text-sm outline-none focus:border-[#09090B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Alt başlıq / Mənşə
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={
                activeTab === 'flower'
                  ? 'Məs: Hollandiya İdxalı'
                  : 'Məs: Əl işi dizayn'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-border-soft text-sm outline-none focus:border-[#09090B]"
            />
          </div>

          {activeTab === 'tier' && (
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-1">
                  Gül sayı
                </label>
                <input
                  type="number"
                  min={5}
                  max={501}
                  value={stemCount}
                  onChange={(e) => setStemCount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-1">
                  Diametr (sm)
                </label>
                <input
                  type="number"
                  value={diameterCm}
                  onChange={(e) => setDiameterCm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-1">
                  Hündürlük (sm)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-sm"
                />
              </div>
            </div>
          )}

          {activeTab !== 'ribbon' && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                {activeTab === 'tier' ? 'Paket Qiyməti (₼)' : 'Əlavə Qiymət Fərqi (₼)'}
              </label>
              <input
                type="number"
                step="1"
                value={priceDelta}
                onChange={(e) => setPriceDelta(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-border-soft text-sm outline-none focus:border-[#09090B]"
              />
            </div>
          )}

          {(activeTab === 'flower' || activeTab === 'ribbon') && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-ink">
                Vizual Rəng Palitrası
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SWATCHES.map((sw) => (
                  <button
                    key={sw.label}
                    type="button"
                    onClick={() => {
                      setColorHex(sw.primary);
                      setSecondaryHex(sw.secondary);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-border-soft text-[11px] font-medium hover:border-[#09090B] cursor-pointer"
                  >
                    <span
                      style={{ backgroundColor: sw.primary }}
                      className="w-3 h-3 rounded-full border border-black/15"
                    />
                    <span>{sw.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-10 h-9 rounded-lg border border-border-soft cursor-pointer"
                />
                <input
                  type="color"
                  value={secondaryHex}
                  onChange={(e) => setSecondaryHex(e.target.value)}
                  className="w-10 h-9 rounded-lg border border-border-soft cursor-pointer"
                />
                <span className="text-[11px] text-muted">
                  Əsas və işıq tonu
                </span>
              </div>
            </div>
          )}

          {activeTab === 'flower' && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Şəkil Linki (URL)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-border-soft text-xs font-mono outline-none focus:border-[#09090B]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold shadow-md cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>Siyahıya Əlavə Et</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {visibleItems.length === 0 ? (
            <div className="p-8 rounded-3xl border border-dashed border-border-soft text-center space-y-3">
              <p className="font-serif text-xl font-semibold text-ink">
                Bu bölmədə hələ xüsusi qeyd yoxdur
              </p>
              <p className="text-xs text-muted max-w-md mx-auto">
                Yuxarıdakı «Kataloqdakı Stok Güllərini Sinxronlaşdır» düyməsinə
                basaraq bütün çeşidləri bazaya gətirə və ya sol tərəfdən yenisini
                əlavə edə bilərsiniz.
              </p>
            </div>
          ) : (
            visibleItems.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                    item.in_stock
                      ? 'bg-white border-border-soft'
                      : 'bg-[#FAFAFA] border-border-soft opacity-60'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex-1 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-border-soft text-sm font-medium"
                      />
                      <input
                        type="text"
                        value={editSubtitle}
                        onChange={(e) => setEditSubtitle(e.target.value)}
                        placeholder="Alt başlıq"
                        className="px-3 py-1.5 rounded-xl border border-border-soft text-xs"
                      />
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-24 px-3 py-1.5 rounded-xl border border-border-soft text-sm font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        className="p-2 rounded-full bg-[#09090B] text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-2 rounded-full bg-cream text-ink cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        {item.color_hex && (
                          <span
                            style={{ backgroundColor: item.color_hex }}
                            className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-ink truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {item.subtitle || 'Atelye seçimi'} •{' '}
                            <span className="font-semibold text-ink">
                              {item.option_type === 'tier'
                                ? `${item.price_delta} ₼`
                                : Number(item.price_delta) === 0
                                ? 'Baza qiymət'
                                : `+${item.price_delta} ₼`}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStock(item)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                            item.in_stock
                              ? 'bg-[#09090B] text-white'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {item.in_stock ? 'Stokda var' : 'Bitib'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditName(item.name);
                            setEditSubtitle(item.subtitle || '');
                            setEditPrice(String(item.price_delta));
                          }}
                          aria-label="Redaktə et"
                          className="p-2 rounded-full hover:bg-cream text-muted hover:text-ink transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label="Sil"
                          className="p-2 rounded-full hover:bg-red-50 text-muted hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}