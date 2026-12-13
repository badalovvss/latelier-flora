import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Hero3D from '@/components/store/Hero3D';
import ScrollAtelierSection from '@/components/store/ScrollAtelierSection';
import { ScrollRevealItem } from '@/components/store/ScrollRevealGrid';
import ProductCard from '@/components/store/ProductCard';
import { ArrowRight, Clock, Flower2, Gift } from 'lucide-react';
import { Category, Product } from '@/types/database';

export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: featuredProducts }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select('*, categories(name, slug)')
      .eq('is_featured', true)
      .order('created_at', { ascending: true })
      .limit(4),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
  ]);

  return (
    <div className="bg-cream text-forest">
      {/* 1. QARA HƏRƏKƏTLİ VƏ SCROLL-3D HERO */}
      <Hero3D />

      {/* 2. ÜSTÜNLÜKLƏR ZOLAĞI (3D Kaskad Açılış) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollRevealItem index={0}>
            <div className="h-full p-6 rounded-3xl bg-white border border-border-soft flex items-start gap-4 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-[#0C0C0E] text-[#C6A87C] flex items-center justify-center shrink-0">
                <Flower2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  Gündəlik Təzə Çiçəklər
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Buketlər əvvəlcədən yığılıb saxlanılmır — yalnız sizin sifarişinizdən sonra hazırlanır.
                </p>
              </div>
            </div>
          </ScrollRevealItem>

          <ScrollRevealItem index={1}>
            <div className="h-full p-6 rounded-3xl bg-white border border-border-soft flex items-start gap-4 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-[#0C0C0E] text-[#C6A87C] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  Dəqiq Saat Aralığı
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Sürprizinizin tam vaxtında çatması üçün istədiyiniz tarix və saat aralığını seçin.
                </p>
              </div>
            </div>
          </ScrollRevealItem>

          <ScrollRevealItem index={2}>
            <div className="h-full p-6 rounded-3xl bg-white border border-border-soft flex items-start gap-4 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-[#0C0C0E] text-[#C6A87C] flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  Anonim Göndəriş İmkanı
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  İstəyinizə uyğun olaraq adınızı gizli saxlayır, yalnız kartdakı sözlərinizi çatdırırıq.
                </p>
              </div>
            </div>
          </ScrollRevealItem>
        </div>
      </section>

      {/* 3. SCROLL-LINKED 3D ATELYE VİTRİNİ */}
      <ScrollAtelierSection />

      {/* 4. KATEQORİYA KEÇİDLƏRİ */}
      {categories && categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
                Bölmələr
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
                Kateqoriyalar üzrə seçin
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(categories as Category[]).map((cat, idx) => (
              <ScrollRevealItem key={cat.id} index={idx}>
                <Link
                  href={`/catalog?category=${cat.slug}`}
                  className="group p-6 rounded-3xl bg-white hover:bg-[#0C0C0E] border border-border-soft transition-all duration-300 flex items-center justify-between shadow-2xs hover:shadow-xl"
                >
                  <span className="font-serif text-xl font-semibold text-forest group-hover:text-[#F7F5F0] transition-colors">
                    {cat.name}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-cream-dark group-hover:bg-white/10 text-forest group-hover:text-[#C6A87C] flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              </ScrollRevealItem>
            ))}
          </div>
        </section>
      )}

      {/* 5. SEÇİLMİŞ 3D PARALLAX BUKET KARTLARI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] font-semibold">
              Atelye Seçimi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
              Ən çox sevilən kompozisiyalar
            </h2>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-[#9A7B4F] transition-colors"
          >
            <span>Bütün kataloqa bax</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {(featuredProducts as Product[])?.map((product, idx) => (
            <ScrollRevealItem key={product.id} index={idx}>
              <ProductCard product={product} />
            </ScrollRevealItem>
          ))}
        </div>
      </section>
    </div>
  );
}