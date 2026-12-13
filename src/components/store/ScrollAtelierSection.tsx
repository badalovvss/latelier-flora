'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function ScrollAtelierSection() {
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
  });

  // Əsas kartın 3D perspektiv açılışı
  const mainRotateY = useTransform(smooth, [0, 0.5, 1], [-14, 0, 10]);
  const mainRotateX = useTransform(smooth, [0, 0.5, 1], [10, 0, -8]);
  const mainScale = useTransform(smooth, [0, 0.5, 1], [0.9, 1.02, 0.96]);

  // Ön plandakı ikinci kartın əks parallax hərəkəti
  const floatY = useTransform(smooth, [0, 1], [65, -65]);
  const floatRotate = useTransform(smooth, [0, 0.5, 1], [-8, -2, 5]);

  // Mətn və şampan xəttinin irəliləyişi
  const lineScaleX = useTransform(smooth, [0.15, 0.7], [0, 1]);

  return (
    <section
      ref={containerRef}
      className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Sol: Scroll ilə Açılan 3D İkiqat Buket Səhnəsi */}
        <div
          style={{ perspective: 1300 }}
          className="lg:col-span-6 relative flex items-center justify-center py-6"
        >
          {/* Arxa Əsas 3D Kart */}
          <motion.div
            style={{
              rotateY: mainRotateY,
              rotateX: mainRotateX,
              scale: mainScale,
              transformStyle: 'preserve-3d',
            }}
            className="relative w-full max-w-[420px] aspect-[4/4.8] rounded-[2.25rem] overflow-hidden border border-border-soft shadow-[0_30px_70px_-20px_rgba(20,20,20,0.22)] bg-cream-dark"
          >
            <Image
              src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=950&q=90"
              alt="Haute Couture Floral Composition"
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0E]/55 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#C6A87C]">
                Signature Collection
              </span>
              <p className="font-serif text-xl font-medium mt-0.5">
                Parisian Rose &amp; Peony
              </p>
            </div>
          </motion.div>

          {/* Ön Planda Süzülən İkinci 3D Detal Kartı */}
          <motion.div
            style={{
              y: floatY,
              rotate: floatRotate,
            }}
            className="hidden sm:block absolute -bottom-2 -right-2 lg:right-2 w-48 aspect-[4/4.5] rounded-3xl p-2 bg-white border border-border-soft shadow-[0_25px_50px_-12px_rgba(12,12,14,0.28)]"
          >
            <div className="relative w-full h-full rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=600&q=85"
                alt="Velvet Gift Box Detail"
                fill
                sizes="192px"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Sağ: Scroll-Linked Editorial Mətn */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-dark border border-border-soft text-xs font-medium text-forest">
            <Sparkles className="w-3.5 h-3.5 text-[#C6A87C]" />
            <span>Atelye Sənətkarlığı</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-forest leading-[1.12]">
            Hər ləçəkdə{' '}
            <span className="italic font-normal text-[#9A7B4F]">
              memarlıq dəqiqliyi
            </span>{' '}
            və zəriflik
          </h2>

          {/* Scroll ilə dolan Şampan Qızılı xətt */}
          <div className="h-[2px] w-full max-w-xs bg-border-soft overflow-hidden rounded-full">
            <motion.div
              style={{ scaleX: lineScaleX, transformOrigin: 'left' }}
              className="h-full w-full bg-[#C6A87C]"
            />
          </div>

          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Kompozisiyalarımız standart şablonlarla deyil, floristika memarlığı
            prinsipləri ilə yığılır. Hər buket xüsusi nəmləndirici kapsul və
            ipək lentlərlə qablaşdırılaraq ilk anındakı təravətini günlərlə
            qoruyur.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-border-soft">
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                90 dəq
              </p>
              <p className="text-xs text-muted mt-0.5">Ekspress çatdırılma</p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                100%
              </p>
              <p className="text-xs text-muted mt-0.5">Təzə Ekvador gülü</p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                360°
              </p>
              <p className="text-xs text-muted mt-0.5">İnteraktiv baxış</p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/catalog"
              className="btn-luxury inline-flex items-center gap-2 bg-[#0C0C0E] hover:bg-[#26262B] text-[#F7F5F0] px-7 py-3.5 rounded-full text-sm font-medium"
            >
              <span>VIP Kolleksiyaya bax</span>
              <ArrowUpRight className="w-4 h-4 text-[#C6A87C]" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}