'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Check } from 'lucide-react';

const MOODS = [
  {
    id: 'romance',
    label: 'Romantik Ehtiras',
    subtitle: 'Dərin duyğular və unudulmaz etiraflar üçün',
    composition: '51 ədəd tünd qırmızı Ekvador qızılgülü + mat qara məxmər qutu',
    note: 'Mum möhürlü sevgi məktubu və saten lent daxildir',
    priceRange: '145 ₼ – 260 ₼',
    image:
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=950&q=90',
  },
  {
    id: 'grace',
    label: 'Zərif Təşəkkür',
    subtitle: 'İncə zövq və səmimi minnətdarlıq ifadəsi',
    composition: 'Ağ pionlar, krem bağ gülləri və təzə evkalipt budaqları',
    note: 'İpək teksturalı ağ kağız bağlama ilə təqdim olunur',
    priceRange: '110 ₼ – 185 ₼',
    image:
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=950&q=90',
  },
  {
    id: 'vip',
    label: 'VIP Yubiley & Təbrik',
    subtitle: 'Xüsusi günlərdə maksimum təəssürat yaratmaq üçün',
    composition: '101 ədəd seçmə qızılgül və gümüşü detallı kral səbəti',
    note: 'Fərdi kuryer və çatdırılmadan öncə video/foto hesabatı',
    priceRange: '220 ₼ – 390 ₼',
    image:
      'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=950&q=90',
  },
  {
    id: 'minimal',
    label: 'Minimalist Estetika',
    subtitle: 'Müasir memarlıq və sakit lüks sevənlər üçün',
    composition: 'Monoxrom ağ Hollandiya lalələri və şüşə silindr vaza',
    note: 'İnteryerə hazır su balanslı vaza komplekti',
    priceRange: '95 ₼ – 160 ₼',
    image:
      'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=950&q=90',
  },
];

export default function MoodConcierge() {
  const [selected, setSelected] = useState(MOODS[0]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-[#09090B] text-white border border-white/10 p-5 sm:p-10 lg:p-14 shadow-[0_30px_80px_-20px_rgba(9,9,11,0.45)]">
        {/* Arxa fon Qara & Metalik Boz Dinamik İşıq Haləsi */}
        <div className="animate-dark-aurora pointer-events-none absolute -top-32 -right-32 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full bg-gradient-to-bl from-[#3F3F46]/65 via-[#27272A]/45 to-transparent blur-3xl" />
        <div
          className="animate-dark-aurora pointer-events-none absolute -bottom-32 -left-24 w-[320px] sm:w-[420px] h-[320px] sm:h-[420px] rounded-full bg-gradient-to-tr from-[#27272A]/70 to-transparent blur-3xl"
          style={{ animationDelay: '-6s' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#A1A1AA] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Fərdi Florist Konserji</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-white mt-2">
              Hissinizə uyğun kompozisiyanı tapın
            </h2>
          </div>

          {/* Sürüşən Aktiv Arxa Planlı Seçim Düymələri */}
          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            {MOODS.map((mood) => {
              const isActive = mood.id === selected.id;
              return (
                <motion.button
                  key={mood.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelected(mood)}
                  className={`relative px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#09090B] font-semibold'
                      : 'text-[#A1A1AA] hover:text-white bg-white/[0.06] border border-white/10'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mood-active-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-white shadow-md"
                    />
                  )}
                  <span className="relative z-10">{mood.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Canlı Dəyişən 3D Məzmun */}
        <div className="relative z-10 pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, scale: 0.94, rotateY: -10 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.96, rotateY: 10 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1100 }}
                className="relative aspect-[4/4.2] sm:aspect-[4/4.4] w-full max-w-[380px] sm:max-w-[400px] mx-auto rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden border border-white/15 shadow-2xl"
              >
                <Image
                  src={selected.image}
                  alt={selected.label}
                  fill
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full bg-[#09090B]/85 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
                  {selected.priceRange}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5 sm:space-y-6"
              >
                <div>
                  <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#A1A1AA]">
                    {selected.subtitle}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-4xl font-semibold text-white mt-2">
                    {selected.label}
                  </h3>
                </div>

                <div className="space-y-3 sm:space-y-3.5 pt-1">
                  <div className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#A1A1AA]">Tövsiyə olunan tərkib</p>
                      <p className="text-xs sm:text-sm font-medium text-white mt-0.5">
                        {selected.composition}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#A1A1AA]">Atelye toxunuşu</p>
                      <p className="text-xs sm:text-sm font-medium text-white mt-0.5">
                        {selected.note}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-1 sm:pt-2">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-block"
                  >
                    <Link
                      href="/catalog"
                      className="btn-luxury inline-flex items-center gap-2.5 bg-white hover:bg-[#E4E4E7] text-[#09090B] px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-xs sm:text-sm font-semibold"
                    >
                      <span>Uyğun buketləri seç</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}