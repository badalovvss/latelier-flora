import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Hero3D from '@/components/store/Hero3D';
import AtelierStandards3D from '@/components/store/AtelierStandards3D';
import ScrollAtelierSection from '@/components/store/ScrollAtelierSection';
import SignatureShowcase3D from '@/components/store/SignatureShowcase3D';
import BespokeBouquetBuilder from '@/components/store/BespokeBouquetBuilder';
import MoodConcierge from '@/components/store/MoodConcierge';
import { ScrollRevealItem } from '@/components/store/ScrollRevealGrid';
import ProductCard from '@/components/store/ProductCard';
import { ArrowRight } from 'lucide-react';
import { Category, Product } from '@/types/database';
import { BespokeOptionRow } from '@/types/bespoke';

export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: allProducts }, { data: categories }, { data: bespokeOptions }] =
    await Promise.all([
      supabase
        .from('products')
        .select('*, categories(name, slug)')
        .order('created_at', { ascending: true }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('bespoke_options')
        .select('*')
        .order('sort_order', { ascending: true }),
    ]);

  const typedProducts = (allProducts as Product[]) || [];
  const featuredProducts = typedProducts.filter((p) => p.is_featured).slice(0, 4);

  return (
    <div className="bg-cream text-forest">
      {/* 1. LUSION REAL-TIME GLSL BUKETLİ HERO */}
      <Hero3D />

      {/* 2. 3D Z-DƏRİNLİKLİ ATELYE STANDARTLARI */}
      <AtelierStandards3D />

      {/* 3. SCROLL-LINKED İPƏK-ŞÜŞƏ BOTANİK KOMPOZİSİYA */}
      <ScrollAtelierSection />

      {/* 4. KATEQORİYA KEÇİDLƏRİ */}
      {categories && categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs uppercase tracking-[0.22em] text-muted font-semibold">
                Bölmələr
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink mt-1">
                Kateqoriyalar üzrə seçin
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(categories as Category[]).map((cat, idx) => (
              <ScrollRevealItem key={cat.id} index={idx}>
                <Link
                  href={`/catalog?category=${cat.slug}`}
                  className="group p-6 rounded-3xl bg-white hover:bg-[#09090B] border border-border-soft transition-all duration-300 flex items-center justify-between shadow-2xs hover:shadow-xl active:scale-95"
                >
                  <span className="font-serif text-lg sm:text-xl font-semibold text-ink group-hover:text-white transition-colors">
                    {cat.name}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-cream-dark group-hover:bg-white/10 text-ink group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              </ScrollRevealItem>
            ))}
          </div>
        </section>
      )}

      {/* 5. SEÇİLMİŞ 3D PARALLAX BUKET KARTLARI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-muted font-semibold">
              Atelye Seçimi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink mt-1">
              Ən çox sevilən kompozisiyalar
            </h2>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-[#52525B] transition-colors active:scale-95"
          >
            <span>Bütün kataloqa bax</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {featuredProducts.map((product, idx) => (
            <ScrollRevealItem key={product.id} index={idx}>
              <ProductCard product={product} />
            </ScrollRevealItem>
          ))}
        </div>
      </section>

      {/* 6. STICKY 3D HORIZONTAL LOOKBOOK SƏHNƏSİ */}
      <SignatureShowcase3D />

      {/* 7. STOKDAKI BÜTÜN GÜLLƏRLƏ İŞLƏYƏN «ÖZ BUKETİNİ YARAT» ATELYESİ */}
      <BespokeBouquetBuilder
        baseProductId={featuredProducts[0]?.id}
        products={typedProducts}
        bespokeOptions={(bespokeOptions as BespokeOptionRow[]) || []}
      />

      {/* 8. İNTERAKTİV ƏHVAL & HƏDİYYƏ KONSERJİ */}
      <MoodConcierge />
    </div>
  );
}