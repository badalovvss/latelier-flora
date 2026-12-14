'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Clock } from 'lucide-react';
import LusionSculpture3D from './LusionSculpture3D';

export default function Hero3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const heroRotateX = useTransform(smoothProgress, [0, 1], [0, 8]);
  const heroScale = useTransform(smoothProgress, [0, 1], [1, 0.95]);
  const heroY = useTransform(smoothProgress, [0, 1], [0, 44]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.92], [1, 0.35]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -normY * 6, y: normX * 7 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1400 }}
      className="relative w-full overflow-hidden bg-[#09090B] border-b border-white/10"
    >
      {/* Arxa Fon: Dinamik İşıq Haləsi + Telefona Uyğun Kiçilən 3D Obsidian Buket Holoqramı */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="animate-dark-aurora absolute -top-36 -left-36 w-[300px] sm:w-[620px] h-[300px] sm:h-[620px] rounded-full bg-gradient-to-tr from-[#27272A]/70 via-[#3F3F46]/30 to-transparent blur-3xl opacity-85" />

        {/* Telefonda (mobile) holoqram 56% ölçüsünə düşür və yuxarı mərkəzə səliqəli oturur */}
        <div className="absolute inset-x-0 top-0 h-[56%] sm:h-full origin-top scale-[0.56] sm:scale-100 transition-transform duration-300">
          <LusionSculpture3D />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/65 via-[#09090B]/20 to-transparent" />
      </div>

      {/* HERO MƏZMUNU */}
      <motion.div
        style={{
          rotateX: heroRotateX,
          scale: heroScale,
          y: heroY,
          opacity: heroOpacity,
          transformStyle: 'preserve-3d',
        }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Sol Mətn Bloku */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/[0.07] border border-white/15 backdrop-blur-md text-[11px] sm:text-xs font-medium text-[#E4E4E7]"
            >
              <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Bakı üzrə 90 dəqiqəyə ekspress çatdırılma</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.1] tracking-tight"
            >
              Hisslərinizi{' '}
              <span className="italic font-normal text-[#A1A1AA]">sənət əsərinə</span>{' '}
              çevirən lüks buketlər
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-sm sm:text-base text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              Ekvador və Hollandiyadan xüsusi seçilmiş təzə çiçəklər, atelye
              dizaynlı məxmər qutular və fərdi təbrik kartları ilə unudulmaz
              anlar yaradın.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="/catalog"
                  className="btn-luxury inline-flex items-center gap-2.5 bg-white hover:bg-[#E4E4E7] text-[#09090B] px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-xs sm:text-sm font-semibold shadow-lg"
                >
                  <span>Kolleksiyanı kəşf et</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 rounded-full bg-black/40 hover:bg-white/[0.12] backdrop-blur-md border border-white/15 text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  <span>Sifarişi izlə</span>
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.32 }}
              className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-md border-t border-white/15 text-xs text-[#D4D4D8]"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                <span>Göndərilmədən öncə real foto təsdiqi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-white shrink-0" />
                <span>24/7 fasiləsiz VIP sifariş qəbulu</span>
              </div>
            </motion.div>
          </div>

          {/* Sağ Tünd Çərçivəli 3D Parallax Buket Vitrini */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex justify-center"
          >
            <div
              style={{
                transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative w-full max-w-[420px] sm:max-w-[470px] aspect-[4/4.5] sm:aspect-[4/4.6] rounded-[2rem] sm:rounded-[2.25rem] p-2.5 sm:p-3 bg-gradient-to-b from-white/25 via-white/5 to-transparent backdrop-blur-xs border border-white/20 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
            >
              <div className="relative w-full h-full rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden bg-[#121215]">
                <Image
                  src="https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90"
                  alt="L'Atelier Flora VIP Qızılgül Buketi"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 470px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />

                <div className="absolute bottom-4 sm:bottom-5 left-4 sm:left-5 right-4 sm:right-5 flex items-center justify-between px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-[#09090B]/85 backdrop-blur-md border border-white/15">
                  <div>
                    <p className="font-serif text-sm sm:text-base font-semibold text-white">
                      Noir Velvet Edition
                    </p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      51 ədəd Ekvador qızılgülü
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white text-[#09090B] text-xs font-bold shrink-0">
                    195.00 ₼
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}