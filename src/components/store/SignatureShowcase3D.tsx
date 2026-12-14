'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
} from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';

const STAGES = [
  {
    number: '01',
    tag: 'NOIR VELVET SERIES',
    title: 'Məxmər Qutuda 51 Ekvador Qızılgülü',
    desc: 'Xüsusi toxunuşlu mat qara məxmər qutu, dərin bordo ləçəklər və saten lentlə hazırlanmış imza kompozisiya.',
    price: '195.00 ₼',
    image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=90',
  },
  {
    number: '02',
    tag: 'HAUTE COUTURE PEONY',
    title: 'Hollandiya Pion və Ağ Orxideya',
    desc: 'Zərif pastel çalarlar, təbii ipək kağız qablaşdırma və uzunmüddətli təravət kapsulu ilə atelye seçimi.',
    price: '165.00 ₼',
    image:
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1000&q=90',
  },
  {
    number: '03',
    tag: 'BESPOKE VIP CONCIERGE',
    title: 'Möhürlü Açıqca & Gecə Çatdırılması',
    desc: 'İstəyinizə uyğun xəttatlıqla yazılmış mum möhürlü məktub və göndərilmədən öncə studiya foto təsdiqi.',
    price: '240.00 ₼',
    image:
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=90',
  },
];

export default function SignatureShowcase3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (latest < 0.36) {
      setActiveIndex(0);
    } else if (latest < 0.72) {
      setActiveIndex(1);
    } else {
      setActiveIndex(2);
    }
  });

  const card0Opacity = useTransform(smoothProgress, [0, 0.28, 0.42], [1, 1, 0]);
  const card0Scale = useTransform(smoothProgress, [0, 0.35], [1, 0.88]);
  const card0RotateY = useTransform(smoothProgress, [0, 0.35], [0, -18]);
  const card0Y = useTransform(smoothProgress, [0, 0.35], [0, -40]);

  const card1Opacity = useTransform(
    smoothProgress,
    [0.26, 0.38, 0.64, 0.76],
    [0, 1, 1, 0]
  );
  const card1Scale = useTransform(
    smoothProgress,
    [0.26, 0.42, 0.64, 0.76],
    [0.88, 1, 1, 0.88]
  );
  const card1RotateY = useTransform(
    smoothProgress,
    [0.26, 0.42, 0.64, 0.76],
    [18, 0, 0, -18]
  );
  const card1Y = useTransform(
    smoothProgress,
    [0.26, 0.42, 0.64, 0.76],
    [40, 0, 0, -40]
  );

  const card2Opacity = useTransform(smoothProgress, [0.62, 0.75, 1], [0, 1, 1]);
  const card2Scale = useTransform(smoothProgress, [0.62, 0.78, 1], [0.88, 1, 1]);
  const card2RotateY = useTransform(smoothProgress, [0.62, 0.78, 1], [18, 0, 0]);
  const card2Y = useTransform(smoothProgress, [0.62, 0.78, 1], [40, 0, 0]);

  const stageMotionStyles = [
    { opacity: card0Opacity, scale: card0Scale, rotateY: card0RotateY, y: card0Y },
    { opacity: card1Opacity, scale: card1Scale, rotateY: card1RotateY, y: card1Y },
    { opacity: card2Opacity, scale: card2Scale, rotateY: card2RotateY, y: card2Y },
  ];

  const progressHeight = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={containerRef}
      className="relative h-[220vh] md:h-[250vh] bg-[#09090B] text-white border-y border-white/10"
    >
      <div className="sticky top-24 md:top-20 h-[calc(100dvh-6rem)] md:h-[calc(100dvh-5rem)] min-h-[540px] overflow-hidden flex items-center py-6">
        {/* Arxa fon Qara & Tüstülü Boz Dinamik İşıq Haləsi */}
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-dark-aurora absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[720px] h-[380px] sm:h-[720px] rounded-full bg-gradient-to-tr from-[#27272A]/80 via-[#3F3F46]/35 to-transparent blur-3xl" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
            {/* Sol: Səhnə Sayğacı və Smooth Dəyişən Mətn */}
            <div className="lg:col-span-5 space-y-4 sm:space-y-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/[0.07] border border-white/15 text-[11px] font-medium text-white tracking-widest uppercase">
                  <Sparkles className="w-3 h-3 text-[#A1A1AA]" />
                  <span>İmza Vitrin</span>
                </span>
                <span className="font-serif text-sm text-[#A1A1AA]">
                  0{activeIndex + 1} / 0{STAGES.length}
                </span>
              </div>

              <div className="min-h-[145px] sm:min-h-[200px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-2.5 sm:space-y-3"
                  >
                    <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#A1A1AA] font-semibold">
                      {STAGES[activeIndex].tag}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-white leading-[1.12]">
                      {STAGES[activeIndex].title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed line-clamp-3">
                      {STAGES[activeIndex].desc}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-4 sm:gap-5 pt-1">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/catalog"
                    className="btn-luxury inline-flex items-center gap-2 bg-white hover:bg-[#E4E4E7] text-[#09090B] px-5 sm:px-6 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold"
                  >
                    <span>Kolleksiyaya keç</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </motion.div>

                <AnimatePresence mode="wait">
                  <motion.span
                    key={STAGES[activeIndex].price}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="font-serif text-xl sm:text-2xl font-semibold text-white"
                  >
                    {STAGES[activeIndex].price}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* Aşağı Pillə Göstəriciləri */}
              <div className="flex items-center gap-2.5 pt-1 sm:pt-2">
                {STAGES.map((stage, i) => (
                  <motion.div
                    key={stage.number}
                    layout
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={`h-1 rounded-full ${
                      activeIndex === i
                        ? 'w-12 bg-white'
                        : 'w-4 bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Mərkəz/Sağ: 3D Perspektivdə Dəyişən Kartlar */}
            <div
              style={{ perspective: 1400 }}
              className="lg:col-span-6 relative h-[270px] sm:h-[440px] flex items-center justify-center"
            >
              {STAGES.map((stage, idx) => (
                <motion.div
                  key={stage.number}
                  style={{
                    ...stageMotionStyles[idx],
                    transformStyle: 'preserve-3d',
                    pointerEvents: activeIndex === idx ? 'auto' : 'none',
                  }}
                  className="absolute w-full max-w-[300px] sm:max-w-[430px] aspect-[4/4.3] sm:aspect-[4/4.5] rounded-[1.75rem] sm:rounded-[2rem] p-2 sm:p-2.5 bg-gradient-to-b from-white/20 via-white/5 to-transparent border border-white/15 shadow-[0_35px_90px_rgba(0,0,0,0.9)]"
                >
                  <div className="relative w-full h-full rounded-[1.35rem] sm:rounded-[1.5rem] overflow-hidden bg-[#121215]">
                    <Image
                      src={stage.image}
                      alt={stage.title}
                      fill
                      sizes="(max-width: 640px) 300px, 430px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />

                    <div className="absolute top-3 sm:top-4 right-3 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#09090B]/80 backdrop-blur-md border border-white/20 flex items-center justify-center font-serif text-xs sm:text-sm text-white">
                      {stage.number}
                    </div>

                    <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-[#09090B]/85 backdrop-blur-md border border-white/15">
                      <span className="font-serif text-xs sm:text-base text-white line-clamp-1">
                        {stage.title}
                      </span>
                      <span className="text-[11px] sm:text-xs font-bold text-[#E4E4E7] shrink-0 ml-2">
                        {stage.price}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Sağ Kənar Şaquli Scroll Şkalası */}
            <div className="hidden lg:flex lg:col-span-1 justify-end">
              <div className="w-[2px] h-56 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  style={{ height: progressHeight }}
                  className="w-full bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}