'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import HeroBouquetCanvas from './HeroBouquetCanvas';

export default function HeroSection() {
  return (
    <section className="relative min-h-[88vh] bg-[#09090B] text-white overflow-hidden flex items-center pt-20 pb-12 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Sol Mətn Bloku */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:col-span-6 text-center lg:text-left space-y-5 z-10 order-2 lg:order-1"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] uppercase tracking-[0.25em] text-amber-300/90">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>L&apos;Atelier Flora • Bakı</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1] text-white">
              Duyğuların{' '}
              <span className="italic font-normal text-zinc-200">
                kutyur çiçək
              </span>{' '}
              memarlığı
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Ekvadorun yüksək zirvələrindən seçilmiş qızılgüllər və hər bir detalı əl işi ilə
              hazırlanan eksklüziv buket kolleksiyası.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Link
                href="/kolleksiya"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
              >
                <span>Kolleksiyaya bax</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/sifarisi-izle"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white/[0.04] border border-white/15 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Sifarişi izlə
              </Link>
            </div>
          </motion.div>

          {/* Sağ / Telefonda Üst: Mobilə Uyğunlaşan 3D Buket Holoqramı */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center"
          >
            <HeroBouquetCanvas />
          </motion.div>
        </div>
      </div>
    </section>
  );
}