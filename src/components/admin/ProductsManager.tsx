'use client';

import { useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { Bouquet3DConfig, Category, Product, SizeOption } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Star,
  X,
  Search,
  Sparkles,
  ImageIcon,
  Rotate3d,
} from 'lucide-react';

interface ProductsManagerProps {
  initialProducts: Product[];
  categories: Category[];
}

const DEFAULT_SIZES: SizeOption[] = [
  { label: 'Standart', price_add: 0, desc: '15–19 ədəd təzə çiçək' },
  { label: 'Premium', price_add: 45, desc: '29–35 ədəd zəngin həcm' },
  { label: 'VIP', price_add: 95, desc: '51+ ədəd möhtəşəm kompozisiya' },
];

const DEFAULT_3D_CONFIG: Bouquet3DConfig = {
  enabled: true,
  packaging: 'velvet_box',
  boxColor: '#1E352B',
  flowerType: 'roses',
  primaryColor: '#B83A3A',
  secondaryColor: '#E6A89C',
  density: 'lush',
  foliage: 'both',
  ribbonColor: '#D4AF37',
};

const DEMO_IMAGES = [
  {
    label: 'Qızılgül Buketi',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85',
  },
  {
    label: 'Pion & Pastel',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=85',
  },
  {
    label: 'Hədiyyə Qutusu',
    url: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=85',
  },
];

function createSlug(text: string): string {
  const map: Record<string, string> = {
    ə: 'e',
    Ə: 'e',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ü: 'u',
    Ü: 'u',
    ş: 's',
    Ş: 's',
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
  };
  return text
    .split('')
    .map((ch) => map[ch] || ch)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function ProductsManager({
  initialProducts,
  categories,
}: ProductsManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || '');
  const [basePrice, setBasePrice] = useState<string>('95');
  const [imageUrl, setImageUrl] = useState(DEMO_IMAGES[0].url);
  const [model3dUrl, setModel3dUrl] = useState<string>('');
  const [uploading3d, setUploading3d] = useState<boolean>(false);
  const [config3d, setConfig3d] = useState<Bouquet3DConfig>(DEFAULT_3D_CONFIG);
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.categories?.name &&
        p.categories.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // 1-klik Stok dəyişmə
  const handleToggleStock = async (product: Product) => {
    setBusyId(product.id);
    const nextStock = !product.in_stock;
    const supabase = createClient();

    const { error } = await supabase
      .from('products')
      .update({ in_stock: nextStock })
      .eq('id', product.id);

    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, in_stock: nextStock } : p))
      );
    }
    setBusyId(null);
  };

  // 1-klik Ana səhifə vitrini (Featured) dəyişmə
  const handleToggleFeatured = async (product: Product) => {
    setBusyId(product.id);
    const nextFeatured = !product.is_featured;
    const supabase = createClient();

    const { error } = await supabase
      .from('products')
      .update({ is_featured: nextFeatured })
      .eq('id', product.id);

    if (!error) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_featured: nextFeatured } : p
        )
      );
    }
    setBusyId(null);
  };

  // Məhsul silmə
  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `“${product.title}” məhsulunu kataloqdan silmək istədiyinizə əminsiniz?`
    );
    if (!confirmed) return;

    setBusyId(product.id);
    const supabase = createClient();

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);

    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    }
    setBusyId(null);
  };

  // .glb 3D fayl yükləmə
  const handle3dFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.glb')) {
      setFormError('Zəhmət olmasa yalnız .glb formatında 3D model seçin.');
      return;
    }

    setUploading3d(true);
    setFormError('');
    const supabase = createClient();
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;

    const { error: uploadError } = await supabase.storage
      .from('models-3d')
      .upload(fileName, file, { contentType: 'model/gltf-binary' });

    if (uploadError) {
      setFormError('3D model yüklənərkən xəta baş verdi: ' + uploadError.message);
      setUploading3d(false);
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from('models-3d')
      .getPublicUrl(fileName);

    setModel3dUrl(publicUrlData.publicUrl);
    setUploading3d(false);
  };

  // Modal açmaq (Yeni və ya Redaktə)
  const openCreateModal = () => {
    setEditingProduct(null);
    setTitle('');
    setCategoryId(categories[0]?.id || '');
    setBasePrice('95');
    setImageUrl(DEMO_IMAGES[0].url);
    setModel3dUrl('');
    setConfig3d(DEFAULT_3D_CONFIG);
    setDescription('');
    setInStock(true);
    setIsFeatured(true);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setCategoryId(product.category_id || categories[0]?.id || '');
    setBasePrice(String(product.base_price));
    setImageUrl(product.image_url);
    setModel3dUrl(product.model_3d_url || '');
    setConfig3d(
      product.config_3d
        ? { ...DEFAULT_3D_CONFIG, ...product.config_3d }
        : DEFAULT_3D_CONFIG
    );
    setDescription(product.description || '');
    setInStock(product.in_stock);
    setIsFeatured(product.is_featured);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedPrice = Number(basePrice);
    if (!title.trim() || isNaN(parsedPrice) || parsedPrice <= 0 || !imageUrl.trim()) {
      setFormError('Zəhmət olmasa ad, düzgün qiymət və şəkil linkini daxil edin.');
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const matchedCategory = categories.find((c) => c.id === categoryId);

    try {
      if (editingProduct) {
        const { data, error } = await supabase
          .from('products')
          .update({
            title: title.trim(),
            category_id: categoryId || null,
            base_price: parsedPrice,
            image_url: imageUrl.trim(),
            model_3d_url: model3dUrl.trim() || null,
            config_3d: config3d,
            description: description.trim() || null,
            in_stock: inStock,
            is_featured: isFeatured,
          })
          .eq('id', editingProduct.id)
          .select()
          .single();

        if (error || !data) throw new Error(error?.message || 'Yeniləmə xətası');

        setProducts((prev) =>
          prev.map((p) =>
            p.id === editingProduct.id
              ? {
                  ...(data as Product),
                  categories: matchedCategory
                    ? { name: matchedCategory.name, slug: matchedCategory.slug }
                    : undefined,
                }
              : p
          )
        );
      } else {
        const uniqueSlug = `${createSlug(title)}-${Math.floor(100 + Math.random() * 900)}`;

        const { data, error } = await supabase
          .from('products')
          .insert({
            title: title.trim(),
            slug: uniqueSlug,
            category_id: categoryId || null,
            base_price: parsedPrice,
            image_url: imageUrl.trim(),
            model_3d_url: model3dUrl.trim() || null,
            config_3d: config3d,
            description: description.trim() || null,
            size_options: DEFAULT_SIZES,
            in_stock: inStock,
            is_featured: isFeatured,
          })
          .select()
          .single();

        if (error || !data) throw new Error(error?.message || 'Əlavə etmə xətası');

        const createdWithCat: Product = {
          ...(data as Product),
          categories: matchedCategory
            ? { name: matchedCategory.name, slug: matchedCategory.slug }
            : undefined,
        };

        setProducts((prev) => [createdWithCat, ...prev]);
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Yadda saxlayarkən xəta baş verdi.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Üst İdarəetmə Zolağı */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-border-soft shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Məhsul adı və ya kateqoriya axtar..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
          />
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-luxury inline-flex items-center justify-center gap-2 bg-forest hover:bg-forest-light text-cream px-6 py-3 rounded-full text-sm font-medium shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4 text-gold" />
          <span>Yeni kompozisiya əlavə et</span>
        </button>
      </div>

      {/* Məhsul Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const isBusy = busyId === product.id;
          const has3D = Boolean(product.model_3d_url || product.config_3d?.enabled);

          return (
            <div
              key={product.id}
              className="bg-white rounded-3xl border border-border-soft overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              {/* Şəkil və Üst Nişanlar */}
              <div className="relative h-52 w-full bg-cream-dark">
                <Image
                  src={product.image_url}
                  alt={product.title}
                  fill
                  className={`object-cover ${!product.in_stock ? 'opacity-60 grayscale-[35%]' : ''}`}
                />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {product.categories?.name && (
                      <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-cream/95 text-forest shadow-2xs">
                        {product.categories.name}
                      </span>
                    )}
                    {has3D && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-terracotta text-white shadow-2xs">
                        <Rotate3d className="w-3 h-3" />
                        3D
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleFeatured(product)}
                    title={
                      product.is_featured
                        ? 'Ana səhifə vitrinində göstərilir'
                        : 'Ana səhifə vitrininə əlavə et'
                    }
                    className={`p-2 rounded-full backdrop-blur-xs transition-all cursor-pointer ${
                      product.is_featured
                        ? 'bg-forest text-gold shadow-sm'
                        : 'bg-white/85 text-muted hover:text-forest'
                    }`}
                  >
                    <Star
                      className="w-4 h-4"
                      fill={product.is_featured ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </div>

              {/* Məlumat və İdarəetmə */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-forest leading-snug">
                      {product.title}
                    </h3>
                    <span className="text-base font-bold text-forest shrink-0">
                      {formatPrice(product.base_price)}
                    </span>
                  </div>

                  {product.description && (
                    <p className="text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                </div>

                {/* 1-Klik Stok Keçidi + Redaktə / Sil */}
                <div className="pt-4 border-t border-border-soft flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStock(product)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      product.in_stock
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                    }`}
                  >
                    {product.in_stock ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Stokda var</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Tükənib</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      title="Redaktə et"
                      className="p-2 rounded-full bg-cream hover:bg-cream-dark text-forest transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(product)}
                      title="Sil"
                      className="p-2 rounded-full bg-cream hover:bg-red-50 text-muted hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* YENİ MƏHSUL / REDAKTƏ MODALI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] border border-border-soft max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-border-soft pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-terracotta" />
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  {editingProduct ? 'Məhsulu redaktə et' : 'Yeni kompozisiya'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full text-muted hover:text-forest hover:bg-cream transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-forest mb-1">
                  Buket / Məhsul adı *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Məs: Kral Ekvador Qızılgülləri"
                  className="w-full px-4 py-2.5 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-forest mb-1">
                    Kateqoriya
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-forest mb-1">
                    Standart qiymət (AZN) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-forest mb-1">
                  Fotoşəkil URL *
                </label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-[11px] text-muted">Hazır foto:</span>
                  {DEMO_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-cream-dark hover:bg-forest hover:text-cream text-forest transition-colors cursor-pointer"
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PARAMETRİK 3D KONSTRUKTOR PANELİ */}
              <div className="p-4 rounded-2xl bg-cream/80 border border-border-soft space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest uppercase tracking-wider">
                    360° 3D Görünüş Parametrləri
                  </span>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-forest cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config3d.enabled}
                      onChange={(e) =>
                        setConfig3d({ ...config3d, enabled: e.target.checked })
                      }
                      className="rounded border-border-soft text-forest"
                    />
                    <span>3D Aktivdir</span>
                  </label>
                </div>

                {config3d.enabled && (
                  <div className="space-y-3 pt-2 border-t border-border-soft">
                    {/* Qablaşdırma və Çiçək Növü */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-muted mb-1">
                          Qablaşdırma növü
                        </label>
                        <select
                          value={config3d.packaging}
                          onChange={(e) =>
                            setConfig3d({
                              ...config3d,
                              packaging: e.target.value as Bouquet3DConfig['packaging'],
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-xs text-forest"
                        >
                          <option value="velvet_box">Məxmər Qutu</option>
                          <option value="luxury_wrap">Lüks Kağız Buket</option>
                          <option value="glass_vase">Büllur Şüşə Vaza</option>
                          <option value="wicker_basket">Hörgü Səbət</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-muted mb-1">
                          Çiçək növü
                        </label>
                        <select
                          value={config3d.flowerType}
                          onChange={(e) =>
                            setConfig3d({
                              ...config3d,
                              flowerType: e.target.value as Bouquet3DConfig['flowerType'],
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-xs text-forest"
                        >
                          <option value="roses">Ekvador Qızılgülü</option>
                          <option value="peonies">Pion (Şakayık)</option>
                          <option value="tulips">Holland Laləsi</option>
                          <option value="mixed">Qızılgül & Pion Qarışıq</option>
                        </select>
                      </div>
                    </div>

                    {/* Sıxlıq və Yaşıllıq */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-muted mb-1">
                          Kompozisiya sıxlığı
                        </label>
                        <select
                          value={config3d.density}
                          onChange={(e) =>
                            setConfig3d({
                              ...config3d,
                              density: e.target.value as Bouquet3DConfig['density'],
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-xs text-forest"
                        >
                          <option value="compact">Kompakt (15 çiçək)</option>
                          <option value="lush">Dolğun (24 çiçək)</option>
                          <option value="royal">Royal Günbəz (36 çiçək)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-muted mb-1">
                          Yaşıllıq və dekor
                        </label>
                        <select
                          value={config3d.foliage}
                          onChange={(e) =>
                            setConfig3d({
                              ...config3d,
                              foliage: e.target.value as Bouquet3DConfig['foliage'],
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-border-soft text-xs text-forest"
                        >
                          <option value="both">Evkalipt + Ağ Gipsofila</option>
                          <option value="eucalyptus">Yalnız Evkalipt</option>
                          <option value="gypsophila">Yalnız Ağ Gipsofila</option>
                          <option value="none">Yaşıllıqsız (Sırf çiçək)</option>
                        </select>
                      </div>
                    </div>

                    {/* Rəng Seçimləri (Qutu, Əsas Gül, İkinci Ton, Lent) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                      <div>
                        <label className="block text-[10px] text-muted mb-1">
                          Qutu / Kağız
                        </label>
                        <input
                          type="color"
                          value={config3d.boxColor}
                          onChange={(e) =>
                            setConfig3d({ ...config3d, boxColor: e.target.value })
                          }
                          className="w-full h-8 rounded-lg cursor-pointer border border-border-soft"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted mb-1">
                          Əsas çiçək
                        </label>
                        <input
                          type="color"
                          value={config3d.primaryColor}
                          onChange={(e) =>
                            setConfig3d({ ...config3d, primaryColor: e.target.value })
                          }
                          className="w-full h-8 rounded-lg cursor-pointer border border-border-soft"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted mb-1">
                          İkinci ton
                        </label>
                        <input
                          type="color"
                          value={config3d.secondaryColor}
                          onChange={(e) =>
                            setConfig3d({
                              ...config3d,
                              secondaryColor: e.target.value,
                            })
                          }
                          className="w-full h-8 rounded-lg cursor-pointer border border-border-soft"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted mb-1">
                          İpək lent
                        </label>
                        <input
                          type="color"
                          value={
                            config3d.ribbonColor === 'none'
                              ? '#D4AF37'
                              : config3d.ribbonColor
                          }
                          onChange={(e) =>
                            setConfig3d({ ...config3d, ribbonColor: e.target.value })
                          }
                          className="w-full h-8 rounded-lg cursor-pointer border border-border-soft"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Xüsusi .glb Faylı Yükləmə (İstəyə bağlı) */}
                <div className="pt-2 border-t border-border-soft">
                  <label className="block text-[11px] font-medium text-muted mb-1">
                    Və ya öz xüsusi 3D modelinizi (.glb) yükləyin:
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 cursor-pointer px-4 py-2 rounded-xl bg-white hover:bg-cream-dark border border-dashed border-forest/40 text-xs font-medium text-forest text-center transition-colors">
                      {uploading3d
                        ? 'Yüklənir...'
                        : model3dUrl
                        ? '✓ Xüsusi .glb Model yüklənib (Dəyişdir)'
                        : '+ Kompüterdən .glb faylı seçin'}
                      <input
                        type="file"
                        accept=".glb"
                        onChange={handle3dFileUpload}
                        className="hidden"
                      />
                    </label>
                    {model3dUrl && (
                      <button
                        type="button"
                        onClick={() => setModel3dUrl('')}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-forest mb-1">
                  Qısa təsvir
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Çiçək tərkibi və qablaşdırma haqqında..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="rounded border-border-soft text-forest"
                  />
                  <span>Stokda mövcuddur</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded border-border-soft text-forest"
                  />
                  <span>Ana səhifə vitrinində göstər</span>
                </label>
              </div>

              <div className="pt-4 border-t border-border-soft flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-medium text-muted hover:text-forest cursor-pointer"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading3d}
                  className="btn-luxury px-7 py-3 rounded-full bg-forest hover:bg-forest-light text-cream text-xs sm:text-sm font-medium shadow-md cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Yadda saxlanılır...' : 'Yadda saxla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}